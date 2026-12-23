import type { Score } from '@/lib/catalog'
import { addDays, type DateString } from '@/lib/date'
import type { YearCell } from '@/features/pixels/yearStats'
import { addMonths, monthOf, type MonthString } from '@/features/timeline/monthTimeline'

/** Điểm từng ngày trong tháng, theo thứ tự ngày; null = chưa ghi. */
export type MonthScores = (Score | null)[]

/** Tháng có từ chừng này trang trở xuống: bìa chỉ ghép những ngày đã viết để không thưa thớt. */
const FEW_PAGES = 8

export const pageCount = (scores: MonthScores) => scores.filter(Boolean).length
export const isFewPages = (scores: MonthScores) => pageCount(scores) <= FEW_PAGES

/** Các ô trên bìa và số cột. Ít trang thì ô to dần lên cho kín bìa. */
export function coverTiles(scores: MonthScores, columns: number): { tiles: MonthScores; columns: number } {
  if (!isFewPages(scores)) return { tiles: scores, columns }
  const written = scores.filter(Boolean)
  return { tiles: written, columns: Math.max(1, Math.ceil(Math.sqrt(written.length))) }
}

/** Chuỗi ngày liền dài nhất trong tháng; trang ghi bù không nối chuỗi (như backend). Bằng nhau thì lấy chuỗi sau. */
export function longestSpan(days: { entry_date: DateString; backfilled: boolean }[]) {
  let best: { from: DateString; to: DateString; length: number } | null = null
  let run: typeof best = null
  for (const { entry_date, backfilled } of days) {
    if (backfilled) continue
    run =
      run && addDays(run.to, 1) === entry_date
        ? { from: run.from, to: entry_date, length: run.length + 1 }
        : { from: entry_date, to: entry_date, length: 1 }
    if (!best || run.length >= best.length) best = run
  }
  return best
}

/** Ngày đáng đọc lại: ngày điểm 5 gần nhất, không có thì điểm 4. Tháng không có ngày nào như vậy thì bỏ qua. */
export function highlight<T extends { entry_date: DateString; score: Score }>(entries: T[]): T | null {
  const newest = [...entries].sort((a, b) => b.entry_date.localeCompare(a.entry_date))
  return newest.find((e) => e.score === 5) ?? newest.find((e) => e.score === 4) ?? null
}

/** Tối đa 3 ngày có ảnh, trải từ đầu tới cuối tháng. */
export function photoDays(entries: { entry_date: DateString; photo_count: number }[]): DateString[] {
  const days = entries.filter((e) => e.photo_count > 0).map((e) => e.entry_date).sort()
  if (days.length <= 3) return days
  return [days[0], days[Math.floor(days.length / 2)], days[days.length - 1]]
}

export type Book = {
  month: MonthString
  scores: MonthScores
  pages: number
  /** `done` đã đóng bìa · `writing` tháng này · `empty` tháng đã qua mà chưa có trang nào. */
  kind: 'done' | 'writing' | 'empty'
}

/** Các cuốn trên kệ một năm: từ tháng bắt đầu dùng tới tháng này, cộng tháng cũ hơn có trang ghi bù. */
export function shelfBooks(grid: YearCell[][], joined: DateString, today: DateString): Book[] {
  return grid.flatMap((row) => {
    const month = monthOf(row[0].date)
    const scores = row.filter((c) => c.kind !== 'none').map((c) => c.score)
    const pages = pageCount(scores)
    if (month > monthOf(today) || (month < monthOf(joined) && !pages)) return []
    return [{ month, scores, pages, kind: month === monthOf(today) ? 'writing' : pages ? 'done' : 'empty' } satisfies Book]
  })
}

const STORAGE_KEY = 'jotly:recap-seen'
/** Thẻ báo cuốn tháng trước hiện ở Hôm nay trong chừng này ngày đầu tháng. */
const NOTICE_DAYS = 7

/** Lưu tháng (đã mở cuốn đó) hoặc ngày hôm nay ("Để sau": mai báo lại). */
export function hideRecapNotice(value: MonthString | DateString) {
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // trình duyệt chặn bộ nhớ: chỉ báo lại lần sau
  }
}

/** Tháng vừa đóng bìa cần báo ở Hôm nay; null khi đã qua đầu tháng, đã xem hoặc đã bấm Để sau hôm nay. */
export function recapDue(today: DateString): MonthString | null {
  if (Number(today.slice(8)) > NOTICE_DAYS) return null
  const month = addMonths(monthOf(today), -1)
  try {
    const seen = localStorage.getItem(STORAGE_KEY)
    if (seen === month || seen === today) return null
  } catch {
    // như chưa xem
  }
  return month
}
