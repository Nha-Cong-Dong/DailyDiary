import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BACK_ONLINE_MS, OfflineBanner } from './OfflineBanner'

function setOnline(value: boolean) {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(value)
  act(() => {
    window.dispatchEvent(new Event(value ? 'online' : 'offline'))
  })
}

function renderBanner(path = '/today') {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <OfflineBanner />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('OfflineBanner', () => {
  it('có mạng thì không hiện gì', () => {
    renderBanner()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('mất mạng thì báo ngoại tuyến; có mạng lại thì báo rồi tự ẩn', () => {
    vi.useFakeTimers()
    renderBanner()
    setOnline(false)
    expect(screen.getByRole('status')).toHaveTextContent('Bạn đang ngoại tuyến.')
    expect(screen.getByRole('status')).toHaveTextContent('Vẫn viết được trang hôm nay.')

    setOnline(true)
    expect(screen.getByRole('status')).toHaveTextContent('Đã có mạng lại.')
    act(() => {
      vi.advanceTimersByTime(BACK_ONLINE_MS)
    })
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
