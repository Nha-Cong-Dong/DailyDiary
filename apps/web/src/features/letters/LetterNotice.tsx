import { Mail } from 'lucide-react'
import { Link } from 'react-router'
import { useT } from '@/lib/i18n'
import type { DateString } from '@/lib/date'
import { unseenLetters } from './lettersSeen'
import { useLetters } from './useLetters'

/** Màn Hôm nay: thư gửi tương lai đã tới ngày mở mà chưa xem trên máy này. */
export function LetterNotice({ today }: { today: DateString }) {
  const t = useT()
  const { data } = useLetters()
  const count = unseenLetters(data ?? [], today)
  if (!count) return null
  return (
    <Link
      to="/profile/letters"
      className="lift-sm flex items-center gap-3 rounded-[14px] border-[1.5px] border-stroke bg-lavender-soft px-3.5 py-3 text-sm leading-5 shadow-sm focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <Mail className="size-5 shrink-0" aria-hidden="true" />
      <span className="flex-1 font-semibold">{t('letters:notice.title', { count })}</span>
      <span className="shrink-0 underline underline-offset-4">{t('letters:notice.open')}</span>
    </Link>
  )
}
