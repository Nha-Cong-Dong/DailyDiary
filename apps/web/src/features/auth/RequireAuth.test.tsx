import 'fake-indexeddb/auto'
import { onlineManager, useQuery } from '@tanstack/react-query'
import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { googleLoginUrl } from '@/api/client'
import { todayIn } from '@/lib/date'
import { readOfflineProfile, rememberOfflineProfile } from '@/lib/offline'
import { ME_KEY } from '@/lib/profile'
import { draftUserKey, loadDraft } from '@/lib/storage'
import { makeMe, mockApi, renderWithMe } from '@/test/withMe'
import { Login } from './Login'
import { RequireAuth } from './RequireAuth'

const routes = [
  { path: '/login', Component: Login },
  { path: '/onboarding', element: <p>Lần đầu</p> },
  { Component: RequireAuth, children: [{ path: '/today', element: <p>Hôm nay</p> }] },
]

function mock401() {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify({ error: { code: 'AUTH_REQUIRED', message: 'Bạn cần đăng nhập' } }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    }),
  )
}

describe('RequireAuth', () => {
  it('chưa đăng nhập (401) thì đưa sang trang đăng nhập', async () => {
    mock401()
    renderWithMe(routes, '/today', null)
    expect(await screen.findByRole('heading', { name: 'Đăng nhập vào Jotly' })).toBeInTheDocument()
  })

  it('đã đăng nhập nhưng chưa xong lần đầu thì đưa sang /onboarding', async () => {
    renderWithMe(routes, '/today', makeMe({ onboarded: false }))
    expect(await screen.findByText('Lần đầu')).toBeInTheDocument()
  })

  it('máy chủ lỗi (không phải 401) thì hiện màn trục trặc, có nút thử lại', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ error: { code: 'INTERNAL', message: 'Lỗi' } }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    renderWithMe(routes, '/today', null)
    expect(await screen.findByRole('heading', { name: 'Jotly đang gặp trục trặc' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Thử lại' })).toBeInTheDocument()
    expect(screen.getByText('Mã lỗi: 503')).toBeInTheDocument()
  })

  it('phiên hết hạn khi đang dùng thì trang đăng nhập nhắc lại tài khoản', async () => {
    const { client } = renderWithMe(routes, '/today', makeMe())
    expect(await screen.findByText('Hôm nay')).toBeInTheDocument()
    mock401()
    await client.invalidateQueries({ queryKey: ME_KEY })
    expect(await screen.findByRole('heading', { name: 'Phiên đăng nhập đã hết hạn' })).toBeInTheDocument()
    expect(screen.getByText('an@example.com')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Đăng nhập lại với Google/ })).toBeInTheDocument()
  })

  it('đã xong lần đầu thì vào được trang', async () => {
    renderWithMe(routes, '/today', makeMe())
    expect(await screen.findByText('Hôm nay')).toBeInTheDocument()
  })
})

describe('RequireAuth khi tải lại hồ sơ', () => {
  it('/me lỗi rồi hồi lại thì màn đang mở không bị gỡ, chữ đang gõ còn nguyên', async () => {
    const { client } = renderWithMe([{ Component: RequireAuth, children: [{ path: '/x', element: <input aria-label="ô" /> }] }], '/x', makeMe())
    const input = await screen.findByLabelText('ô')
    fireEvent.change(input, { target: { value: 'đang gõ' } })
    client.setQueryDefaults(ME_KEY, { retry: false })
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response('{}', { status: 503 }))
    await client.invalidateQueries({ queryKey: ME_KEY })
    await waitFor(() => expect(client.getQueryState(ME_KEY)?.status).toBe('error'))
    expect(screen.getByLabelText('ô')).toBe(input)
    mockApi(makeMe())
    await client.invalidateQueries({ queryKey: ME_KEY })
    await waitFor(() => expect(client.getQueryState(ME_KEY)?.status).toBe('success'))
    expect(screen.getByLabelText('ô')).toBe(input)
    expect(input).toHaveValue('đang gõ')
  })
})

describe('RequireAuth khi mất mạng', () => {
  function setOnline(value: boolean) {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(value)
    act(() => {
      onlineManager.setOnline(value)
      window.dispatchEvent(new Event(value ? 'online' : 'offline'))
    })
  }
  function Month() {
    const { data } = useQuery({ queryKey: ['calendar', 2026, 10], queryFn: () => 'Lịch tháng 10' })
    return <p>{data ?? 'Đang tải'}</p>
  }
  const withMonth = [...routes, { Component: RequireAuth, children: [{ path: '/timeline', Component: Month }] }]

  afterEach(() => {
    setOnline(true)
    localStorage.removeItem('jotly:offline')
  })

  it('mở /today: viết được, giữ ngay vào kho nháp; có mạng lại thì tự gửi rồi vào trang', async () => {
    const me = makeMe()
    const calls = mockApi(me)
    await rememberOfflineProfile(me)
    setOnline(false)
    renderWithMe(routes, '/today', null)
    fireEvent.click(await screen.findByRole('button', { name: /Hé nở/ }))
    fireEvent.change(screen.getByLabelText('Nội dung'), { target: { value: 'Nấu canh chua' } })
    expect(await screen.findByText('Đã giữ trên máy này. Có mạng sẽ tự lưu.')).toBeInTheDocument()
    expect(calls).toHaveLength(0)
    const today = todayIn(me.timezone)
    const key = await draftUserKey(me.email)
    await waitFor(async () => expect((await loadDraft(key, today))?.fields.content).toBe('Nấu canh chua'))

    setOnline(true)
    expect(await screen.findByText('Hôm nay')).toBeInTheDocument()
    expect(calls.find((c) => c.method === 'PUT')?.body).toMatchObject({ score: 4, content: 'Nấu canh chua' })
    expect(await loadDraft(key, today)).toBeNull()
  })

  it('mở màn khác thì báo cần có mạng, mời viết hôm nay', async () => {
    await rememberOfflineProfile(makeMe())
    setOnline(false)
    renderWithMe(withMonth, '/timeline', null)
    expect(await screen.findByRole('heading', { name: 'Cần có mạng để mở trang này' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Viết hôm nay' })).toHaveAttribute('href', '/today')
  })

  it('máy chưa từng đăng nhập thì không mời viết', async () => {
    setOnline(false)
    renderWithMe(routes, '/today', null)
    expect(await screen.findByRole('heading', { name: 'Cần có mạng để mở trang này' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Viết hôm nay' })).not.toBeInTheDocument()
  })

  it('đang dùng thì mất mạng: màn chưa tải báo cần có mạng, có mạng lại thì tự hiện', async () => {
    setOnline(false)
    renderWithMe(withMonth, '/timeline', makeMe())
    expect(await screen.findByRole('heading', { name: 'Cần có mạng để mở trang này' })).toBeInTheDocument()
    setOnline(true)
    expect(await screen.findByText('Lịch tháng 10')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Cần có mạng để mở trang này' })).not.toBeInTheDocument()
  })

  it('máy chỉ nhớ mã đã băm, múi giờ, bộ biểu tượng; phiên hết hạn thì xóa', async () => {
    const { client } = renderWithMe(routes, '/today', makeMe())
    await waitFor(() => expect(readOfflineProfile()).not.toBeNull())
    expect(Object.keys(JSON.parse(localStorage.getItem('jotly:offline')!)).sort()).toEqual(['iconSetId', 'timeZone', 'userKey'])
    expect(localStorage.getItem('jotly:offline')).not.toContain('an@example.com')
    mock401()
    await client.invalidateQueries({ queryKey: ME_KEY })
    await waitFor(() => expect(readOfflineProfile()).toBeNull())
  })
})

describe('Trang đăng nhập', () => {
  it('nút Google là link điều hướng thẳng tới API, kèm múi giờ trình duyệt; hiện lỗi từ ?error=', async () => {
    mock401()
    renderWithMe(routes, '/login?error=email_unverified', null)
    const link = await screen.findByRole('link', { name: /Thử lại với Google/ })
    expect(link.getAttribute('href')).toMatch(/\/auth\/google\/login\?tz=/)
    expect(screen.getByText(/chưa được xác minh/)).toBeInTheDocument()
    expect(googleLoginUrl('Asia/Ho_Chi_Minh')).toBe('http://localhost:8000/auth/google/login?tz=Asia%2FHo_Chi_Minh')
  })

  it('đã đăng nhập thì không ở lại trang đăng nhập', async () => {
    renderWithMe(routes, '/login', makeMe())
    expect(await screen.findByText('Hôm nay')).toBeInTheDocument()
  })
})
