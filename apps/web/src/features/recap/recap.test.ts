import { beforeEach, describe, expect, it } from 'vitest'
import { yearStats } from '@/features/pixels/yearStats'
import type { Score } from '@/lib/catalog'
import { coverLayout, FORMATS, type CoverFormat } from './coverImage'
import { coverTiles, hideRecapNotice, highlight, longestSpan, photoDays, recapDue, shelfBooks, type MonthScores } from './recap'

const month = (written: number): MonthScores => Array.from({ length: 31 }, (_, i) => (i < written ? 3 : null))

describe('bìa sổ', () => {
  it('ít trang thì chỉ ghép ngày đã viết, nhiều trang thì đủ mọi ngày', () => {
    expect([0, 1, 4, 5, 8].map((n) => coverTiles(month(n), 5)).map((c) => [c.tiles.length, c.columns])).toEqual([
      [0, 1], [1, 1], [4, 2], [5, 3], [8, 3],
    ])
    expect([9, 31].map((n) => coverTiles(month(n), 5)).map((c) => [c.tiles.length, c.columns])).toEqual([[31, 5], [31, 5]])
  })
})

describe('ảnh bìa', () => {
  it('cuốn sổ không tràn khổ ảnh và không đè lên logo, tháng nào cũng vậy', () => {
    const months = [1, 2, 3, 5, 8, 9, 31].map(month).concat([28, 29, 30].map((n) => month(20).slice(0, n)))
    for (const format of Object.keys(FORMATS) as CoverFormat[])
      for (const scores of months)
        for (const withText of [true, false]) {
          const { tiles, columns } = coverTiles(scores, FORMATS[format].columns)
          const { book, head, rows, tile, footerY, width } = coverLayout(format, tiles.length, columns, withText)
          expect(head + rows * tile).toBeCloseTo(book.h)
          expect(Math.min(book.x, book.y)).toBeGreaterThanOrEqual(72)
          expect(book.x + book.w).toBeLessThanOrEqual(width - 72)
          expect(book.y + book.h).toBeLessThanOrEqual(footerY - 56 + 0.01)
        }
  })
})

describe('điều đáng nhớ trong tháng', () => {
  it('chuỗi dài nhất bỏ qua trang ghi bù', () => {
    const day = (d: number, backfilled = false) => ({ entry_date: `2026-11-${String(d).padStart(2, '0')}`, backfilled })
    expect(longestSpan([day(1), day(2), day(3, true), day(4), day(5), day(6)])).toEqual({ from: '2026-11-04', to: '2026-11-06', length: 3 })
    expect(longestSpan([])).toBeNull()
  })

  it('ngày nổi bật là ngày vui gần nhất, không bao giờ là ngày điểm thấp', () => {
    const e = (d: string, score: Score) => ({ entry_date: `2026-11-${d}`, score })
    expect(highlight([e('02', 5), e('20', 5), e('28', 4)])?.entry_date).toBe('2026-11-20')
    expect(highlight([e('02', 4), e('20', 1)])?.entry_date).toBe('2026-11-02')
    expect(highlight([e('02', 3), e('20', 1)])).toBeNull()
  })

  it('ảnh trải đều trong tháng, tối đa 3 ngày', () => {
    const e = (d: number, photo_count = 1) => ({ entry_date: `2026-11-0${d}`, photo_count })
    expect(photoDays([e(9), e(7), e(5), e(3), e(1), e(2, 0)])).toEqual(['2026-11-01', '2026-11-05', '2026-11-09'])
  })
})

describe('kệ sổ', () => {
  it('từ tháng bắt đầu dùng tới tháng này; tháng cũ có trang ghi bù vẫn có sổ', () => {
    const days = ['2026-03-05', '2026-08-01', '2026-10-02'].map((entry_date) => ({ entry_date, score: 4 as Score }))
    const { grid } = yearStats(2026, days, '2026-11-15', '2026-08-10')
    expect(shelfBooks(grid, '2026-08-10', '2026-11-15').map((b) => [b.month, b.kind, b.pages])).toEqual([
      ['2026-03', 'done', 1], ['2026-08', 'done', 1], ['2026-09', 'empty', 0], ['2026-10', 'done', 1], ['2026-11', 'writing', 0],
    ])
  })
})

describe('thẻ báo ở Hôm nay', () => {
  beforeEach(() => localStorage.clear())
  it('chỉ đầu tháng; mở sổ thì thôi, Để sau thì mai báo lại', () => {
    expect(recapDue('2027-01-01')).toBe('2026-12')
    expect(recapDue('2027-01-08')).toBeNull()
    hideRecapNotice('2027-01-01')
    expect(recapDue('2027-01-01')).toBeNull()
    expect(recapDue('2027-01-02')).toBe('2026-12')
    hideRecapNotice('2026-12')
    expect(recapDue('2027-01-02')).toBeNull()
  })
})
