import { addDays, type DateString } from '@/lib/date'

const STORAGE_KEY = 'jotly:letters-seen'
/** Thư mở đã lâu mà máy này chưa từng xem thì thôi không báo. */
const NOTICE_DAYS = 30

/** Đã xem màn Thư vào ngày `today`: mọi thư mở tới hôm đó coi như đã biết. */
export function markLettersSeen(today: DateString) {
  try {
    localStorage.setItem(STORAGE_KEY, today)
  } catch {
    // trình duyệt chặn bộ nhớ: chỉ báo lại lần sau
  }
}

/** Số thư đã tới ngày mở từ sau lần xem gần nhất. */
export function unseenLetters(letters: { reveal_date: DateString }[], today: DateString): number {
  let seen = ''
  try {
    seen = localStorage.getItem(STORAGE_KEY) ?? ''
  } catch {
    // như chưa xem
  }
  return letters.filter((l) => l.reveal_date <= today && l.reveal_date > seen && l.reveal_date >= addDays(today, -NOTICE_DAYS)).length
}
