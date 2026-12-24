import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithMe } from '@/test/withMe'

const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36 Edg/143.0'
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Mobile Safari/537.36'
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
const qr = { name: 'Mã QR mở trang tải Jotly' }

/** Nạp lại module để mỗi bài là một lần mở trang mới. */
async function open(ua: string) {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(ua)
  vi.resetModules()
  const { InstallPage } = await import('./InstallPage')
  ;(await import('@/lib/install')).listenForInstall()
  renderWithMe([{ path: '/tai', Component: InstallPage }], '/tai', null)
  expect(await screen.findByRole('heading', { level: 1, name: 'Tải Jotly' })).toBeInTheDocument()
}

beforeEach(() => localStorage.clear())
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Trang tải Jotly', () => {
  it('Windows: có mã QR; chưa được mở hộp cài thì chỉ cách, được rồi thì mở hộp cài, xong thì chỉ chỗ tìm', async () => {
    await open(WINDOWS)
    expect(screen.getByRole('img', qr)).toBeInTheDocument()
    // Chưa có trên Store: chỉ báo trước, không phải link.
    expect(screen.getByText('Microsoft Store')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Microsoft Store/ })).toBeNull()
    const install = screen.getByRole('button', { name: 'Cài cho Windows' })
    fireEvent.click(install)
    expect(await screen.findByRole('dialog', { name: 'Cài Jotly lên máy tính' })).toHaveTextContent('cuối thanh địa chỉ')
    fireEvent.click(screen.getByRole('button', { name: 'Đã hiểu' }))

    const prompt = vi.fn().mockResolvedValue({ outcome: 'accepted' })
    fireEvent(window, Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt }))
    fireEvent.click(await screen.findByRole('button', { name: 'Cài cho Windows' }))
    expect(prompt).toHaveBeenCalledOnce()
    expect(await screen.findByText(/Mở menu Start/)).toBeInTheDocument()
  })

  it('Android: có nút cài, không có mã QR', async () => {
    await open(ANDROID)
    expect(screen.getByRole('button', { name: 'Cài Jotly' })).toBeInTheDocument()
    expect(screen.queryByRole('img', qr)).toBeNull()
  })

  it('iPhone: hiện sẵn từng bước', async () => {
    await open(IPHONE)
    expect(screen.getByText('Thêm vào MH chính')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cài Jotly' })).toBeNull()
  })

  it.each([
    ['Zalo trên Android', `${ANDROID} Zalo android/12100500`],
    ['WebView Android', ANDROID.replace('Pixel 9)', 'Pixel 9; wv)')],
    ['Messenger trên iPhone', IPHONE.replace(' Safari/604.1', ' [FBAN/MessengerForiOS;FBAV/480.0]')],
    ['WebView iPhone', IPHONE.replace(' Version/18.0', '').replace(' Safari/604.1', '')],
  ])('%s: báo chưa cài được và cho chép link', async (_, ua) => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { clipboard: { writeText } }))
    await open(ua)
    expect(screen.getByText('Mở bằng trình duyệt')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cài Jotly' })).toBeNull()
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Chép link' })))
    expect(writeText).toHaveBeenCalledWith('https://jotly.io.vn/tai')
  })

  it('mở bằng app đã cài: chỉ có nút Mở Jotly', async () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('standalone'), addEventListener: () => {}, removeEventListener: () => {} }))
    await open(WINDOWS)
    expect(screen.getByRole('link', { name: 'Mở Jotly' })).toHaveAttribute('href', '/today')
    expect(screen.queryByRole('button', { name: 'Cài cho Windows' })).toBeNull()
  })
})
