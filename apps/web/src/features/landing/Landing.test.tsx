import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { HomePage } from '@/routes/HomePage'
import { makeMe, mockApi, renderWithMe } from '@/test/withMe'
import { LookBack } from './LookBack'
import { OneTapGuest } from './OneTapDemo'
import { greeting, summarize } from './useHomeSummary'

describe('Tóm tắt trang chủ', () => {
  it('đếm ngày đã ghi trong tháng và chuỗi; hôm nay chưa ghi thì chuỗi tính tới hôm qua', () => {
    const day = (entry_date: string, score: 1 | 2 | 3 | 4 | 5 = 3) => ({ entry_date, score, sub_icon: null })
    const s = summarize(['2026-09-30', '2026-10-01', '2026-10-03', '2026-10-04', '2026-10-05'].map((d) => day(d)), '2026-10-06')
    expect(s).toMatchObject({ recorded: 4, daysSoFar: 6, streak: 3, todayWritten: false })
    // Lịch xem trước dùng đúng các ngày đã đếm (không lệch với dòng "đã ghi X/Y ngày").
    expect(Object.keys(s.days).map(Number)).toEqual([1, 3, 4, 5])
    expect(summarize([day('2026-10-05'), day('2026-10-06', 5)], '2026-10-06')).toMatchObject({
      streak: 2,
      todayWritten: true,
      days: { 6: { score: 5 } },
    })
  })

  it('lời chào theo giờ ở múi giờ hồ sơ', () => {
    const at = new Date('2026-10-18T14:00:00Z') // 21:00 ở Việt Nam
    expect(greeting('Minh An', 'Asia/Ho_Chi_Minh', at)).toBe('Chào buổi tối, Minh An')
    expect(greeting('Minh An', 'America/Los_Angeles', at)).toBe('Chào buổi sáng, Minh An')
    // 0h–5h không còn là "buổi tối".
    expect(greeting('Minh An', 'Asia/Ho_Chi_Minh', new Date('2026-10-18T19:30:00Z'))).toBe('Khuya rồi, Minh An')
  })
})

describe('Trang chủ', () => {
  it('chưa đăng nhập: nút Google và "Bắt đầu viết", không có menu tài khoản', async () => {
    renderWithMe([{ path: '/', Component: HomePage }], '/', null)
    expect(await screen.findAllByRole('link', { name: 'Tiếp tục với Google' })).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'Bắt đầu viết' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Tài khoản của/ })).not.toBeInTheDocument()
    // Hai bộ chọn: ở đầu trang (từ màn sm) và ở chân trang (điện thoại).
    for (const button of screen.getAllByRole('button', { name: 'Tiếng Việt' })) expect(button).toHaveAttribute('aria-pressed', 'true')
    for (const button of screen.getAllByRole('button', { name: 'English' })) expect(button).toHaveAttribute('aria-pressed', 'false')
  })

  it('bấm EN: trang chủ đổi sang tiếng Anh và nhớ lựa chọn', async () => {
    renderWithMe([{ path: '/', Component: HomePage }], '/', null)
    fireEvent.click((await screen.findAllByRole('button', { name: 'English' }))[0])
    expect(await screen.findByRole('link', { name: 'Start writing' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Bắt đầu viết' })).not.toBeInTheDocument()
    for (const button of screen.getAllByRole('button', { name: 'English' })) expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(localStorage.getItem('jotly.lang')).toBe('en')
  })

  it('đã đăng nhập: vào "/" thì chuyển thẳng tới /today', async () => {
    const me = makeMe()
    mockApi(me)
    renderWithMe([{ path: '/', Component: HomePage }, { path: '/today', element: <p>Trang hôm nay</p> }], '/', me)
    expect(await screen.findByText('Trang hôm nay')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Tiếp tục với Google' })).not.toBeInTheDocument()
  })

  it('chưa đăng nhập: không gọi API lịch tháng', async () => {
    const paths: string[] = []
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      paths.push(new URL((input as Request).url).pathname)
      return new Response(JSON.stringify({ error: { code: 'AUTH_REQUIRED', message: 'Bạn cần đăng nhập' } }), { status: 401 })
    })
    renderWithMe([{ path: '/', Component: HomePage }], '/', null)
    expect(await screen.findAllByRole('link', { name: 'Tiếp tục với Google' })).toHaveLength(2)
    expect(paths.some((p) => p.startsWith('/calendar'))).toBe(false)
  })
})

describe('Một chạm (khách, dữ liệu mẫu)', () => {
  it('chọn 14/10 còn trống rồi chấm điểm thì thành ghi bù; "Quay về hôm nay" đưa về hôm nay', () => {
    render(<OneTapGuest />)
    expect(screen.getByText('Chạm một mức là hôm nay đã được ghi.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Thứ Tư 14/10, chưa ghi' }))
    expect(screen.getByText('Thứ Tư, 14/10 của bạn thế nào?')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Điểm 5, Nở rộ' }))
    expect(screen.getByRole('status')).toHaveTextContent('Ghi bùĐã ghi bù 14/10: điểm 5 · Nở rộ.')
    expect(screen.getByRole('button', { name: 'Thứ Tư 14/10, điểm 5, ghi bù' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'Quay về hôm nay' }))
    expect(screen.getByText('Hôm nay của bạn thế nào?')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Điểm 4, Hé nở' }))
    expect(screen.getByRole('status')).toHaveTextContent('Điểm 4 · Hé nở. Đã ghi lại hôm nay.')
  })
})

describe('Nhìn lại', () => {
  it('chọn tab hoặc dùng mũi tên thì đổi phần, phần không hiện bị ẩn khỏi trình đọc màn hình', () => {
    render(<LookBack />)
    const day = screen.getByRole('tab', { name: 'Ngày' })
    expect(day).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('button', { name: 'Phần trước' })).toBeDisabled()
    fireEvent.click(screen.getByRole('tab', { name: 'Năm' }))
    expect(screen.getByRole('tab', { name: 'Năm' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('button', { name: 'Phần sau' })).toBeDisabled()
    expect(document.getElementById('f2-slide-0')).toHaveAttribute('aria-hidden', 'true')
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'Home' })
    expect(day).toHaveAttribute('aria-selected', 'true')
    expect(day).toHaveFocus()
  })
})

