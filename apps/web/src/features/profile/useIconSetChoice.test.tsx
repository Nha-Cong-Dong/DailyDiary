import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ProfilePage } from '@/routes/ProfilePage'
import { makeMe, mockApi, renderWithMe } from '@/test/withMe'

type Reply = { status: number; code: string } | { waitFor: Promise<void> }

/** Hồ sơ với API giả; `replies` điều khiển các PATCH /me đầu tiên, hết thì trả lời bình thường. */
async function openProfile(replies: Reply[] = []) {
  const me = makeMe()
  const calls = mockApi(me)
  const normal = vi.mocked(globalThis.fetch).getMockImplementation()!
  const sent: unknown[] = []
  vi.mocked(globalThis.fetch).mockImplementation(async (input, init) => {
    const request = input as Request
    if (request.method !== 'PATCH' || new URL(request.url).pathname !== '/me') return normal(input, init)
    sent.push(((await request.clone().json()) as { icon_set_id?: string }).icon_set_id)
    const reply = replies.shift()
    if (reply && 'status' in reply) {
      return new Response(JSON.stringify({ error: { code: reply.code, message: 'x' } }), {
        status: reply.status,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    if (reply && 'waitFor' in reply) await reply.waitFor
    return normal(input, init)
  })
  const view = renderWithMe([{ path: '/profile', Component: ProfilePage }, { path: '/x', element: null }], '/profile', me)
  await screen.findByRole('button', { name: 'Mèo con' })
  return { ...view, me, calls, sent }
}

const set = (name: string) => screen.getByRole('button', { name })
const pick = (name: string) => fireEvent.click(set(name))
const pressed = (name: string) => expect(set(name)).toHaveAttribute('aria-pressed', 'true')
const soon = { timeout: 3000 }

describe('Đổi bộ icon trong Hồ sơ', () => {
  it('bấm nhanh qua nhiều bộ: ô đổi ngay từng lần, chỉ gửi bộ cuối', async () => {
    const { me, sent } = await openProfile()
    for (const name of ['Mèo con', 'Cánh diều', 'Tách trà', 'Con thuyền', 'Đom đóm']) {
      pick(name)
      pressed(name)
    }
    expect(sent).toEqual([])
    await waitFor(() => expect(me.icon_set_id).toBe('firefly'), soon)
    expect(sent).toEqual(['firefly'])
    pressed('Đom đóm')
  })

  it('đổi ý về bộ cũ khi bộ mới đang gửi: máy chủ vẫn nhận bộ cũ sau cùng', async () => {
    let release = () => {}
    const { me, sent } = await openProfile([{ waitFor: new Promise<void>((r) => (release = r)) }])
    pick('Mèo con')
    await waitFor(() => expect(sent).toEqual(['cat']), soon)
    pick('Mầm → hoa nở')
    release()
    await waitFor(() => expect(sent).toEqual(['cat', 'sprout']), soon)
    await waitFor(() => expect(me.icon_set_id).toBe('sprout'))
    pressed('Mầm → hoa nở')
  })

  it('bị chặn vì đổi quá nhanh: quay về bộ đang lưu, nhắc nhẹ nhàng, Thử lại thì lưu được', async () => {
    const { me } = await openProfile([{ status: 429, code: 'RATE_LIMITED' }])
    pick('Mèo con')
    expect(await screen.findByRole('alert', undefined, soon)).toHaveTextContent('Bạn đổi nhanh quá, Jotly tưởng là robot mất rồi!')
    pressed('Mầm → hoa nở')
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }))
    pressed('Mèo con')
    await waitFor(() => expect(me.icon_set_id).toBe('cat'))
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
    pressed('Mèo con')
  })

  it('máy chủ lỗi: báo chưa lưu được', async () => {
    await openProfile([{ status: 500, code: 'INTERNAL' }])
    pick('Mèo con')
    expect(await screen.findByRole('alert', undefined, soon)).toHaveTextContent('Chưa lưu được bộ icon. Thử lại nhé.')
    pressed('Mầm → hoa nở')
  })

  it('rời trang khi chưa kịp gửi thì gửi luôn', async () => {
    const { sent, unmount } = await openProfile()
    pick('Mèo con')
    unmount()
    await waitFor(() => expect(sent).toEqual(['cat']), { timeout: 300 })
  })
})

describe('Lưu lỗi ở mục khác trong Hồ sơ', () => {
  it('múi giờ: quay về múi giờ đang lưu và báo lỗi, Thử lại thì lưu được', async () => {
    const { me } = await openProfile([{ status: 500, code: 'INTERNAL' }])
    const field = screen.getByLabelText('Múi giờ')
    fireEvent.change(field, { target: { value: 'Asia/Tokyo' } })
    expect(await screen.findByRole('alert')).toHaveTextContent('Chưa lưu được. Thử lại nhé.')
    expect(field).toHaveValue('Asia/Ho_Chi_Minh')
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }))
    await waitFor(() => expect(me.timezone).toBe('Asia/Tokyo'))
    expect(field).toHaveValue('Asia/Tokyo')
  })
})
