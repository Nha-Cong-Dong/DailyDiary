import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { HomePage } from '@/routes/HomePage'
import { makeMe, mockApi, renderWithMe } from '@/test/withMe'
import { LANDING_PATH } from '@/lib/session'
import { LookBack } from './LookBack'
import { OneTapGuest } from './OneTapDemo'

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

  it('máy tính có nút cài, mã QR và link tải; điện thoại chỉ có link ở chân trang', async () => {
    const ua = vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0 Safari/537.36')
    const { unmount } = renderWithMe([{ path: '/', Component: HomePage }], '/', null)
    expect(await screen.findAllByRole('button', { name: 'Cài cho Windows' })).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'jotly.io.vn/tai' })).toHaveAttribute('href', '/tai')
    expect(screen.getByRole('img', { name: 'Mã QR mở trang tải Jotly' })).toBeInTheDocument()
    unmount()
    ua.mockReturnValue('Mozilla/5.0 (Linux; Android 15; Pixel 9) Chrome/143.0 Mobile Safari/537.36')
    renderWithMe([{ path: '/', Component: HomePage }], '/', null)
    expect(await screen.findByRole('link', { name: 'Tải Jotly' })).toHaveAttribute('href', '/tai')
    expect(screen.queryByRole('button', { name: 'Cài cho Windows' })).toBeNull()
    ua.mockRestore()
  })

  it('trong app Windows đã cài: không mời tải nữa', async () => {
    const ua = vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0 Safari/537.36')
    Object.defineProperty(navigator, 'standalone', { value: true, configurable: true })
    renderWithMe([{ path: '/', Component: HomePage }], '/', null)
    expect(await screen.findByRole('link', { name: 'Bắt đầu viết' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Tải về' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Cài cho Windows' })).toBeNull()
    Reflect.deleteProperty(navigator, 'standalone')
    ua.mockRestore()
  })

  it('bấm EN: trang chủ đổi sang tiếng Anh và nhớ lựa chọn', async () => {
    renderWithMe([{ path: '/', Component: HomePage }], '/', null)
    fireEvent.click((await screen.findAllByRole('button', { name: 'English' }))[0])
    // Dò theo vai trò lặp lại trên cả trang chủ rất chậm: chờ chữ trước, kiểm tra vai trò một lần.
    await screen.findAllByText('Start writing', {}, { timeout: 10_000 })
    expect(screen.getByRole('link', { name: 'Start writing' })).toBeInTheDocument()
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

  it('đã đăng nhập, bấm logo: xem trang giới thiệu, nút dẫn về hôm nay thay cho đăng nhập', async () => {
    const me = makeMe()
    mockApi(me)
    renderWithMe([{ path: '/', Component: HomePage }], LANDING_PATH, me)
    const open = await screen.findAllByRole('link', { name: 'Mở trang hôm nay' })
    for (const link of open) expect(link).toHaveAttribute('href', '/today')
    expect(screen.queryByText('Tiếp tục với Google')).toBeNull()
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

