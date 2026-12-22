import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { draftUserKey, resetStorageForTests, saveDraft } from '@/lib/storage'
import { makeEntry, makeMe, mockApi, renderWithMe } from '@/test/withMe'
import { TodayEntry } from './TodayEntry'
import { addDays, todayIn } from '@/lib/date'

function renderToday() {
  return renderWithMe([{ path: '/', Component: TodayEntry }], '/')
}

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory()
  resetStorageForTests()
})
// Rời màn thì tự lưu nốt (đúng như app thật): chờ lần lưu đó xong trước khi test sau giả API mới.
afterEach(async () => {
  cleanup()
  await new Promise((r) => setTimeout(r, 100))
})

describe('TodayEntry', () => {
  it('ngày đầu tiên: hướng dẫn chờ người dùng tự chấm điểm, rồi đi từng bước tới hết và không hiện lại', async () => {
    localStorage.removeItem('jotly:guide-dismissed')
    const me = makeMe({ joined_at: new Date().toISOString() })
    mockApi(me)
    renderWithMe([{ path: '/', Component: TodayEntry }], '/', me)
    expect(await screen.findByText('Ô đầu tiên của bạn đang chờ.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /chạm để ghi bù/ })).toBeNull()
    expect(screen.getByRole('dialog', { name: 'Đi một vòng Jotly nhé?' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu' }))
    expect(screen.getByRole('dialog', { name: 'Chạm một mức cho hôm nay' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Tiếp' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Điểm 4, Hé nở' }))
    expect(await screen.findByText('ngày. Mai ghi tiếp để lên 2.')).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Đây là ô của hôm nay' })).toBeInTheDocument()
    for (const name of [/^Muốn kể thêm/, /^Thêm biểu tượng/, /^Theo tháng/, /^Cả năm/, /^Bạn bè/, /^Quên gì/]) {
      fireEvent.click(screen.getByRole('button', { name: 'Tiếp' }))
      expect(screen.getByRole('dialog', { name })).toBeInTheDocument()
    }
    fireEvent.click(screen.getByRole('button', { name: 'Xong' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(localStorage.getItem('jotly:guide-dismissed')).toBe('1')
  })

  it('người đã có trang cũ: hướng dẫn không tự mở', async () => {
    localStorage.removeItem('jotly:guide-dismissed')
    const yesterday = addDays(todayIn('Asia/Ho_Chi_Minh'), -1)
    mockApi(makeMe(), { [yesterday]: makeEntry(yesterday) })
    renderToday()
    await screen.findByText('ngày liền. Viết hôm nay để lên 2.')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('đang có chuỗi: chấm điểm cộng đúng một, không cộng lần nữa khi dữ liệu tải lại sau khi lưu', async () => {
    const today = todayIn('Asia/Ho_Chi_Minh')
    const old = Object.fromEntries([1, 2].map((n) => [addDays(today, -n), makeEntry(addDays(today, -n))]))
    const calls = mockApi(makeMe(), old)
    renderToday()
    expect(await screen.findByText('ngày liền. Viết hôm nay để lên 3.')).toBeInTheDocument()
    const loads = () => calls.filter((c) => c.path.startsWith('/calendar/')).length
    const before = loads()
    fireEvent.click(screen.getByRole('button', { name: 'Điểm 4, Hé nở' }))
    const kept = await screen.findByText('ngày liền. Hẹn bạn ngày mai.')
    expect(kept.previousElementSibling).toHaveTextContent(/^3$/)
    await waitFor(() => expect(loads()).toBeGreaterThan(before))
    await new Promise((r) => setTimeout(r, 50))
    expect(screen.getByText('ngày liền. Hẹn bạn ngày mai.').previousElementSibling).toHaveTextContent(/^3$/)
  })

  it('vắng lâu ngày: chào lại, nói trang gần nhất và mời ghi bù hôm qua', async () => {
    const today = todayIn('Asia/Ho_Chi_Minh')
    const last = addDays(today, -70) // ngoài các tháng vừa tải: phải tìm trong GET /pixels
    mockApi(makeMe(), { [last]: makeEntry(last) })
    renderToday()
    expect(await screen.findByText('Mừng bạn quay lại.')).toBeInTheDocument()
    const [, m, d] = last.split('-').map(Number)
    expect(screen.getByText(new RegExp(`Trang gần nhất là ${d}/${m}`))).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ghi bù hôm qua' })).toHaveAttribute('href', `/day/${addDays(today, -1)}/backfill`)
  })

  it('chấm điểm là lưu ngay (tạo mới, không gửi updated_at); phần "Thêm chút nữa?" mở ra sau', async () => {
    const calls = mockApi(makeMe())
    renderToday()
    fireEvent.click(await screen.findByRole('button', { name: 'Điểm 4, Hé nở' }))
    expect(screen.getByRole('heading', { name: 'Thêm chút nữa?' })).toBeInTheDocument()
    expect(await screen.findByText(/Đã ghi lại hôm nay lúc/, undefined, { timeout: 5000 })).toBeInTheDocument()
    const put = calls.find((c) => c.method === 'PUT')!
    expect(put.path).toBe(`/entries/${todayIn('Asia/Ho_Chi_Minh')}`)
    expect(put.body).toMatchObject({ score: 4 })
    expect(put.body).not.toHaveProperty('updated_at')
    expect(put.csrf).toBeNull() // jsdom không có cookie dd_csrf; trình duyệt thật thì có
  })

  it('đổi điểm liền hai lần: lưu nối tiếp (hoặc gộp làm một), bản cuối là điểm sau, không 409', async () => {
    const calls = mockApi(makeMe())
    renderToday()
    fireEvent.click(await screen.findByRole('button', { name: 'Điểm 4, Hé nở' }))
    fireEvent.click(screen.getByRole('button', { name: 'Điểm 5, Nở rộ' }))
    await waitFor(() => expect(calls.filter((c) => c.method === 'PUT').at(-1)?.body).toMatchObject({ score: 5 }))
    await waitFor(() => expect(screen.getByRole('status')).not.toHaveTextContent('Đang lưu'))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.queryByText(/vừa được sửa ở nơi khác/)).toBeNull()
    const puts = calls.filter((c) => c.method === 'PUT')
    expect(puts[0].body).not.toHaveProperty('updated_at')
    if (puts.length > 1) expect(puts[1].body).toMatchObject({ updated_at: expect.any(String) })
  })

  it('mở màn khi hôm nay đã ghi thì hiện lại điểm và chữ đã lưu; Lưu ngay gửi kèm updated_at', async () => {
    const today = todayIn('Asia/Ho_Chi_Minh')
    const calls = mockApi(makeMe(), { [today]: makeEntry(today, { score: 3, title: 'Sáng mưa' }) })
    renderToday()
    expect(await screen.findByDisplayValue('Sáng mưa')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Điểm 3, Nụ' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.change(screen.getByLabelText('Nội dung'), { target: { value: 'Ở nhà đọc sách.' } })
    fireEvent.click(screen.getByRole('button', { name: 'Lưu ngay' }))
    expect(await screen.findByText(/^Đã lưu lúc/)).toBeInTheDocument()
    expect(calls.find((c) => c.method === 'PUT')!.body).toMatchObject({
      title: 'Sáng mưa',
      content: 'Ở nhà đọc sách.',
      updated_at: makeEntry(today).updated_at,
    })
  })

  it('thêm từ khóa bằng Enter và báo trùng không phân biệt dấu', async () => {
    mockApi(makeMe())
    renderToday()
    fireEvent.click(await screen.findByRole('button', { name: 'Điểm 3, Nụ' }))
    fireEvent.click(screen.getByRole('button', { name: '+ Từ khóa' }))
    const input = screen.getByLabelText('Từ khóa mới')
    fireEvent.change(input, { target: { value: 'Đà Lạt' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(screen.getByRole('button', { name: 'Bỏ từ khóa Đà Lạt' })).toBeInTheDocument()

    fireEvent.change(input, { target: { value: 'da lat' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(screen.getByText('Từ khóa này đã có trong ngày')).toBeInTheDocument()
  })

  it('tự động lưu: gõ xong khoảng 4 giây thì gửi PUT, không cần bấm Lưu', async () => {
    const today = todayIn('Asia/Ho_Chi_Minh')
    const calls = mockApi(makeMe(), { [today]: makeEntry(today, { score: 3 }) })
    renderToday()
    fireEvent.change(await screen.findByLabelText('Nội dung'), { target: { value: 'Tự lưu nhé.' } })
    expect(calls.filter((c) => c.method === 'PUT')).toHaveLength(0)
    await waitFor(() => expect(calls.filter((c) => c.method === 'PUT')).toHaveLength(1), { timeout: 6000 })
    expect(calls.find((c) => c.method === 'PUT')!.body).toMatchObject({ content: 'Tự lưu nhé.' })
    expect(await screen.findByText(/^Đã lưu lúc/)).toBeInTheDocument()
  })

  it('mở lại màn: nháp chưa đồng bộ từ lần trước được nạp lại và lưu lên', async () => {
    const today = todayIn('Asia/Ho_Chi_Minh')
    const saved = makeEntry(today, { score: 3, title: 'Bản máy chủ' })
    const calls = mockApi(makeMe(), { [today]: saved })
    const key = await draftUserKey(makeMe().email)
    await saveDraft(key, today, { score: 3, sub_icon: null, flag_color: null, title: 'Bản viết dở', content: '', keywords: [] }, saved.updated_at)
    renderToday()
    expect(await screen.findByDisplayValue('Bản viết dở')).toBeInTheDocument()
    expect(screen.getByText('Đã khôi phục phần bạn viết dở lần trước.')).toBeInTheDocument()
    await waitFor(() => expect(calls.filter((c) => c.method === 'PUT').at(-1)?.body).toMatchObject({ title: 'Bản viết dở' }), {
      timeout: 6000,
    })
  })
})
