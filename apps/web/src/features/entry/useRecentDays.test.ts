import { describe, expect, it } from 'vitest'
import { lastScoredDay, recentDaysFrom, wasAway } from './useRecentDays'

const row = (entry_date: string, score: 1 | 2 | 3 | 4 | 5, sub_icon: string | null = null) => ({ entry_date, score, sub_icon })

describe('recentDaysFrom', () => {
  it('lấy các ngày trước hôm nay, kể cả tháng trước; hôm nay chỉ đánh dấu đã ghi', () => {
    const data = recentDaysFrom([row('2026-09-30', 5), row('2026-10-01', 3, '🧊'), row('2026-10-03', 4)], '2026-10-03', 3)
    expect(data.days).toEqual({ '2026-09-30': { score: 5, sub_icon: null }, '2026-10-01': { score: 3, sub_icon: '🧊' } })
    expect(data).toMatchObject({ streak: 3, todayRecorded: true, last: '2026-10-01' })
  })
})

describe('wasAway', () => {
  const away = (last: string | null) => wasAway({ days: {}, streak: 0, todayRecorded: false, last }, '2026-10-21')
  it('đủ 7 ngày trống mới tính là vắng; chưa từng ghi thì không', () => {
    expect(away('2026-10-14')).toBe(false) // trống 15–20: 6 ngày
    expect(away('2026-10-13')).toBe(true)
    expect(away(null)).toBe(false)
  })
})

describe('lastScoredDay', () => {
  it('đổi vị trí trong chuỗi điểm thành ngày, bỏ qua hôm nay; năm nhuận có 29/2', () => {
    const scores = '0'.repeat(59) + '4' + '3' + '0'.repeat(305) // 29/2 và 1/3/2028
    expect(lastScoredDay(2028, scores, '2028-05-01')).toBe('2028-03-01')
    expect(lastScoredDay(2028, scores, '2028-03-01')).toBe('2028-02-29')
    expect(lastScoredDay(2028, '0'.repeat(366), '2028-05-01')).toBeNull()
  })
})
