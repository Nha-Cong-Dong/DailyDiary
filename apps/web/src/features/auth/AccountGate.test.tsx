import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listenForInstall } from '@/lib/install'
import { makeMe, mockApi, renderWithMe } from '@/test/withMe'
import { AccountGate } from './AccountGate'
import { Login } from './Login'
import { RequireAuth } from './RequireAuth'

const routes = [
  { Component: AccountGate, children: [{ Component: RequireAuth, children: [{ path: '/today', element: <p>Trang hôm nay</p> }] }] },
  { path: '/login', Component: Login },
]
const ask = { name: 'Tiếp tục với tài khoản này?' }

/** Mở bằng app đã cài (true) hay trong trình duyệt (false). */
function openAs(installed: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: installed && query.includes('standalone'),
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

beforeEach(() => localStorage.clear())
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('App đã cài hỏi lại tài khoản', () => {
  it('lần mở đầu hiện tài khoản có sẵn, chưa hiện nhật ký; bấm Tiếp tục thì vào và không hỏi lại', async () => {
    openAs(true)
    const me = makeMe()
    mockApi(me)
    const first = renderWithMe(routes, '/today', me)
    expect(await screen.findByRole('heading', ask)).toBeInTheDocument()
    expect(screen.getByText('an@example.com')).toBeInTheDocument()
    expect(screen.queryByText('Trang hôm nay')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Tiếp tục' }))
    expect(await screen.findByText('Trang hôm nay')).toBeInTheDocument()
    first.unmount()
    renderWithMe(routes, '/today', me)
    expect(await screen.findByText('Trang hôm nay')).toBeInTheDocument()
  })

  it('Dùng tài khoản khác: đăng xuất rồi sang trang đăng nhập; đăng nhập trong app xong không hỏi lại', async () => {
    openAs(true)
    const me = makeMe()
    const calls = mockApi(me)
    const { unmount } = renderWithMe(routes, '/today', me)
    fireEvent.click(await screen.findByRole('button', { name: 'Dùng tài khoản khác' }))
    expect(await screen.findByRole('heading', { name: 'Đăng nhập vào Jotly' })).toBeInTheDocument()
    expect(calls.some((c) => c.path === '/auth/logout')).toBe(true)
    unmount()
    mockApi(me)
    renderWithMe(routes, '/today', me)
    expect(await screen.findByText('Trang hôm nay')).toBeInTheDocument()
  })

  it('đăng xuất lỗi thì ở lại và báo', async () => {
    openAs(true)
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('mất mạng'))
    renderWithMe(routes, '/today')
    fireEvent.click(await screen.findByRole('button', { name: 'Dùng tài khoản khác' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Chưa đăng xuất được.')
    expect(screen.getByRole('heading', ask)).toBeInTheDocument()
  })

  it('mở trong trình duyệt thì không hỏi', async () => {
    openAs(false)
    renderWithMe(routes, '/today')
    expect(await screen.findByText('Trang hôm nay')).toBeInTheDocument()
  })

  it('gỡ app rồi cài lại thì hỏi lại', async () => {
    openAs(true)
    localStorage.setItem('jotly:app-account-confirmed', '1')
    listenForInstall()
    fireEvent(window, new Event('appinstalled'))
    await waitFor(() => expect(localStorage.getItem('jotly:app-account-confirmed')).toBeNull())
    renderWithMe(routes, '/today')
    expect(await screen.findByRole('heading', ask)).toBeInTheDocument()
  })
})
