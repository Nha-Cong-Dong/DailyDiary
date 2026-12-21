import { queryOptions, useQuery } from '@tanstack/react-query'
import { api, toApiError } from '@/api/client'
import type { Score } from '@/lib/catalog'
import { addDays, daysEndingAt, type DateString } from '@/lib/date'

export type RecentDay = { score: Score; sub_icon: string | null }

/** Dữ liệu cho dải 7 ngày kèm chuỗi (WeekStrip) và lời chào khi quay lại ở màn Hôm nay. */
export type RecentDaysData = {
  /** Các ngày đã ghi trước hôm nay, lấy từ (các) tháng chứa 7 ngày qua. */
  days: Record<DateString, RecentDay>
  /** Chuỗi hiện tại theo backend (ghi bù không nối chuỗi). Đã gồm hôm nay khi `todayRecorded`. */
  streak: number
  todayRecorded: boolean
  /** Ngày gần nhất đã ghi trước hôm nay; null = chưa từng ghi. */
  last: DateString | null
}

type Row = { entry_date: DateString; score: Score; sub_icon: string | null }

/** Vắng đủ chừng này ngày thì chào lại. */
const AWAY_DAYS = 7

/** Hàm thuần: gom các trang của những tháng vừa tải thành dữ liệu cho màn Hôm nay. */
export function recentDaysFrom(rows: Row[], today: DateString, streak: number): RecentDaysData {
  const days: Record<DateString, RecentDay> = {}
  let last: DateString | null = null
  for (const r of rows) {
    if (r.entry_date >= today) continue
    days[r.entry_date] = { score: r.score, sub_icon: r.sub_icon }
    if (!last || r.entry_date > last) last = r.entry_date
  }
  return { days, streak, todayRecorded: rows.some((r) => r.entry_date === today), last }
}

/** Đã từng ghi nhưng cả 7 ngày trước hôm nay đều trống. */
export function wasAway({ last }: RecentDaysData, today: DateString): boolean {
  return last !== null && last < addDays(today, -AWAY_DAYS)
}

/** Ngày cuối có điểm trong `scores` (GET /pixels/{year}, ký tự thứ i = ngày thứ i của năm) mà trước hôm nay. */
export function lastScoredDay(year: number, scores: string, today: DateString): DateString | null {
  for (let i = scores.length - 1; i >= 0; i--) {
    if (scores[i] === '0') continue
    const date = addDays(`${year}-01-01`, i)
    if (date < today) return date
  }
  return null
}

async function month(ym: string) {
  const [year, m] = ym.split('-').map(Number)
  const { data, error, response } = await api.GET('/calendar/{year}/{month}', { params: { path: { year, month: m } } })
  if (error || !data) throw toApiError(response, error)
  return data
}

/** Các tháng vừa tải không có trang nào: tìm trang cuối trong năm nay, rồi năm gần nhất có trang. */
async function lastEntryBefore(today: DateString): Promise<DateString | null> {
  const pixels = async (year: number) => (await api.GET('/pixels/{year}', { params: { path: { year } } })).data
  const year = Number(today.slice(0, 4))
  const current = await pixels(year)
  if (!current) return null
  const found = lastScoredDay(year, current.scores, today)
  const older = current.years.filter((y) => y < year).at(-1)
  if (found || !older) return found
  return lastScoredDay(older, (await pixels(older))?.scores ?? '', today)
}

/**
 * Cấu hình truy vấn, dùng chung cho hook và tải trước theo route (routes/prefetch.ts). Đọc lịch tháng của hôm nay, thêm
 * tháng trước khi 7 ngày qua vắt sang. Key nằm dưới ['entries'] nên Sửa / Ghi bù / chấm điểm nhanh làm mới được dải này.
 */
export const recentDaysQuery = (today: DateString) =>
  queryOptions<RecentDaysData>({
    queryKey: ['entries', 'recent', today],
    queryFn: async () => {
      const months = new Set(daysEndingAt(today, AWAY_DAYS + 1).map((d) => d.slice(0, 7)))
      const loaded = await Promise.all([...months].map(month))
      const rows = loaded.flatMap((m) => m.days.map((d) => ({ entry_date: d.entry_date, score: d.score as Score, sub_icon: d.sub_icon })))
      const data = recentDaysFrom(rows, today, loaded[0].stats.current_streak)
      // Lỗi ở bước phụ này chỉ mất lời chào, không làm hỏng dải ngày.
      return data.last ? data : { ...data, last: await lastEntryBefore(today).catch(() => null) }
    },
  })

export function useRecentDays(today: DateString) {
  return useQuery(recentDaysQuery(today))
}
