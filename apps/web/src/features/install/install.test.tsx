import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { InstallInvite } from './InstallInvite'

const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36'
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1'
const title = { name: 'Đặt Jotly lên màn hình chính' }

const device = (ua: string) => vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(ua)

/** Nạp lại module để mỗi bài có trạng thái mới, như một lần mở app. */
async function open(pages = 3) {
  vi.resetModules()
  const lib = await import('@/lib/install')
  const { InstallInvite: Fresh } = await import('./InstallInvite')
  lib.listenForInstall()
  return { lib, view: render(<Fresh pages={pages} />) }
}

function offerPrompt(outcome: 'accepted' | 'dismissed') {
  const prompt = vi.fn().mockResolvedValue({ outcome })
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt })
  fireEvent(window, event)
  return { event, prompt }
}

beforeEach(() => localStorage.removeItem('jotly:install-dismissed'))
afterEach(() => vi.restoreAllMocks())

describe('lời mời cài', () => {
  it('Android: chỉ mời khi trình duyệt cho cài, bấm thì mở hộp cài rồi ẩn', async () => {
    device(ANDROID)
    await open()
    expect(screen.queryByRole('heading', title)).not.toBeInTheDocument()
    const { event, prompt } = offerPrompt('accepted')
    expect(event.defaultPrevented).toBe(true)
    fireEvent.click(await screen.findByRole('button', { name: 'Cài Jotly' }))
    expect(prompt).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole('heading', title)).not.toBeInTheDocument())
  })

  it('từ chối hộp cài thì lần sau không mời nữa, Hồ sơ vẫn còn lối cài', async () => {
    device(ANDROID)
    const { view } = await open()
    offerPrompt('dismissed')
    fireEvent.click(await screen.findByRole('button', { name: 'Cài Jotly' }))
    await waitFor(() => expect(localStorage.getItem('jotly:install-dismissed')).toBe('1'))
    view.unmount()
    const { lib } = await open()
    offerPrompt('dismissed')
    expect(screen.queryByRole('heading', title)).not.toBeInTheDocument()
    function Way() {
      return <p>{String(lib.useInstallWay())}</p>
    }
    render(<Way />)
    expect(screen.getByText('prompt')).toBeInTheDocument()
  })

  it('iPhone: chỉ từng bước thêm bằng tay', async () => {
    device(IPHONE)
    await open()
    fireEvent.click(await screen.findByRole('button', { name: 'Cài Jotly' }))
    const sheet = await screen.findByRole('dialog', title)
    expect(sheet).toHaveTextContent('Thêm vào MH chính')
    fireEvent.click(screen.getByRole('button', { name: 'Đã hiểu' }))
    await waitFor(() => expect(screen.queryByRole('heading', title)).not.toBeInTheDocument())
  })

  it('chưa viết đủ, đang mở bằng app đã cài, hoặc máy tính thì không mời', async () => {
    device(IPHONE)
    const few = await open(2)
    expect(few.view.container).toBeEmptyDOMElement()
    Object.defineProperty(navigator, 'standalone', { value: true, configurable: true })
    expect((await open()).view.container).toBeEmptyDOMElement()
    Reflect.deleteProperty(navigator, 'standalone')
    vi.restoreAllMocks()
    render(<InstallInvite pages={9} />)
    expect(screen.queryByRole('heading', title)).not.toBeInTheDocument()
  })
})
