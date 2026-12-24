import 'fake-indexeddb/auto'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TodayEntry } from '@/features/entry/TodayEntry'
import { YearPixels } from '@/features/pixels/YearPixels'
import { MonthBookPage } from '@/routes/MonthBookPage'
import * as coverImage from './coverImage'
import { recapDue } from './recap'
import { makeEntry, makeMe, mockApi, renderWithMe } from '@/test/withMe'

const photo = { id: '7f0b1a52-0000-4000-8000-000000000001', position: 0, width: 4, height: 3, url: 'https://x/a.webp', thumb_url: 'https://x/a_t.webp' }
const pages = () => ({
  '2026-10-30': makeEntry('2026-10-30', { score: 4 }),
  '2026-11-04': makeEntry('2026-11-04', { score: 1, title: 'Một ngày dài' }),
  '2026-11-05': makeEntry('2026-11-05', { score: 5, title: 'Đà Lạt, sáng đầu tiên', keywords: ['cà phê'], photos: [photo] }),
  '2026-11-06': makeEntry('2026-11-06', { score: 3 }),
})
const at = (iso: string) => vi.useFakeTimers({ toFake: ['Date'], now: new Date(iso) })
const book = { path: '/timeline/:month', Component: MonthBookPage }

beforeEach(() => {
  localStorage.removeItem('jotly:recap-seen')
  at('2026-12-01T03:00:00Z')
})
afterEach(() => vi.useRealTimers())

describe('cuốn sổ của một tháng', () => {
  it('hiện số trang, chuỗi, ngày vui, ảnh, từ khóa; không nhắc ngày điểm thấp', async () => {
    mockApi(makeMe(), pages())
    renderWithMe([book], '/timeline/2026-11')
    expect(await screen.findByRole('heading', { name: 'Cuốn tháng 11 đã đóng bìa' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Bìa vẽ từ 3 ngày đã ghi' })).toBeInTheDocument()
    expect(screen.getByText('Dài nhất là 3 ngày liền, từ 4 đến 6 tháng 11.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Đà Lạt, sáng đầu tiên' })).toHaveAttribute('href', '/day/2026-11-05')
    expect(await screen.findByRole('img', { name: 'Ảnh ngày 5 tháng 11, mở trang đó' })).toHaveAttribute('src', photo.thumb_url)
    expect(screen.getByRole('link', { name: 'cà phê' })).toHaveAttribute('href', '/search')
    expect(screen.queryByText(/Một ngày dài/)).toBeNull()
    for (const link of screen.getAllByRole('link', { name: 'Ghi bù một ngày' })) expect(link).toHaveAttribute('href', '/day/2026-11-30/backfill')
  })

  it('lưu ảnh bìa: vẽ lại khi đổi khổ, chỉ mời chia sẻ khi máy làm được', async () => {
    const render = vi.spyOn(coverImage, 'renderCover').mockResolvedValue(new Blob(['x'], { type: 'image/png' }))
    URL.createObjectURL = vi.fn(() => 'blob:bia')
    URL.revokeObjectURL = vi.fn()
    const share = vi.fn().mockRejectedValue(new DOMException('', 'AbortError'))
    mockApi(makeMe(), pages())
    renderWithMe([book], '/timeline/2026-11')
    fireEvent.click((await screen.findAllByRole('button', { name: 'Lưu ảnh bìa' }))[0])
    const dialog = within(await screen.findByRole('dialog', { name: 'Lưu ảnh bìa' }))
    expect(await dialog.findByRole('link', { name: 'Tải ảnh' })).toHaveAttribute('download', 'jotly-2026-11-portrait.png')
    expect(render.mock.lastCall![0].text).toEqual({ title: 'Tháng 11', sub: '3 trang' })
    expect(dialog.queryByRole('button', { name: 'Chia sẻ' })).toBeNull()

    vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { canShare: () => true, share }))
    fireEvent.click(dialog.getByRole('radio', { name: 'Story 9:16' }))
    fireEvent.click(dialog.getByRole('radio', { name: /Chỉ hoa văn/ }))
    fireEvent.click(await dialog.findByRole('button', { name: 'Chia sẻ' }))
    expect(render.mock.lastCall![0]).toMatchObject({ format: 'story', text: null })
    expect(share.mock.lastCall![0].files[0].name).toBe('jotly-2026-11-story.png')
    expect(dialog.queryByRole('alert')).toBeNull()
    vi.unstubAllGlobals()
  })

  it('mở cuốn cũ hơn không làm thẻ của tháng trước hiện lại', async () => {
    mockApi(makeMe(), pages())
    for (const n of [11, 10]) {
      const view = renderWithMe([book], `/timeline/2026-${n}`)
      await screen.findByRole('heading', { name: `Cuốn tháng ${n} đã đóng bìa` })
      view.unmount()
    }
    expect(recapDue('2026-12-02')).toBeNull()
  })

  it('tháng trống mời ghi bù; tháng này hoặc đường dẫn sai thì về Dòng thời gian', async () => {
    mockApi(makeMe(), pages())
    renderWithMe([book], '/timeline/2026-09')
    expect(await screen.findByRole('heading', { name: 'Tháng 9 chưa có trang nào' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Lưu ảnh bìa' })).toBeNull()
    for (const path of ['/timeline/2026-12', '/timeline/xyz']) {
      const { router } = renderWithMe([book, { path: '/timeline', element: null }], path)
      await waitFor(() => expect(router.state.location.pathname).toBe('/timeline'))
    }
  })
})

describe('kệ sổ', () => {
  it('bấm gáy thì rút đúng cuốn và nhớ trên URL', async () => {
    mockApi(makeMe(), pages())
    const { router } = renderWithMe([{ path: '/pixels', Component: YearPixels }], '/pixels?y=2026')
    fireEvent.click(await screen.findByRole('radio', { name: 'Kệ sổ' }))
    const shelf = within(screen.getByRole('group', { name: 'Kệ sổ các tháng' }))
    expect(shelf.getByRole('button', { name: 'Tháng 11, 3 trang' })).toHaveAttribute('aria-pressed', 'true')
    expect(shelf.getByRole('button', { name: 'Tháng 12, đang viết, 0 trang' })).toBeInTheDocument()
    fireEvent.click(shelf.getByRole('button', { name: 'Tháng 10, 1 trang' }))
    expect(await screen.findByRole('link', { name: 'Mở cuốn tháng 10' })).toHaveAttribute('href', '/timeline/2026-10')
    expect(router.state.location.search).toBe('?y=2026&view=shelf&m=10')
  })
})

describe('thẻ ở Hôm nay', () => {
  const today = [{ path: '/', Component: TodayEntry }]
  it('đầu tháng báo cuốn tháng trước; Để sau thì ẩn', async () => {
    mockApi(makeMe(), pages())
    renderWithMe(today, '/')
    expect(await screen.findByRole('link', { name: 'Xem cuốn sổ' })).toHaveAttribute('href', '/timeline/2026-11')
    fireEvent.click(screen.getByRole('button', { name: 'Để sau' }))
    expect(screen.queryByRole('link', { name: 'Xem cuốn sổ' })).toBeNull()
  })

  it('tháng trước không có trang nào thì không báo', async () => {
    const calls = mockApi(makeMe(), { '2026-10-30': makeEntry('2026-10-30') })
    renderWithMe(today, '/')
    await waitFor(() => expect(calls.some((c) => c.path === '/calendar/2026/11')).toBe(true))
    await screen.findByRole('button', { name: /Điểm 4/ })
    expect(screen.queryByText(/đã đóng bìa/)).toBeNull()
  })
})
