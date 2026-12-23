import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useT } from '@/lib/i18n'
import { strandedDrafts } from '@/lib/pendingDrafts'
import { useProfile } from '@/lib/profile'
import { dayMonth } from '../entryDraft'
import { dayQuery } from '../useDay'

/** Bài viết lúc mất mạng của ngày trước mà máy chủ chưa nhận (thường vì ngày đó đã có bản khác): mời mở ra chọn bản. */
export function HeldDraftNotice() {
  const t = useT()
  const { email, timeZone } = useProfile()
  const { data: held } = useQuery({
    queryKey: ['held-drafts', email],
    queryFn: async ({ client }) => {
      const [first] = await strandedDrafts(email, timeZone)
      if (!first) return null
      // Ngày đó đã có trang: màn Sửa hỏi giữ bản nào. Chưa có: màn Ghi bù nạp nháp rồi tự lưu.
      const entry = await client.fetchQuery({ ...dayQuery(first.date), staleTime: 0 })
      return { date: first.date, to: `/day/${first.date}/${entry ? 'edit' : 'backfill'}` }
    },
    enabled: Boolean(email),
    staleTime: 0,
  })
  if (!held) return null
  return (
    <aside className="flex items-center justify-between gap-3 rounded-[14px] border-[1.5px] border-stroke bg-card px-3.5 py-3 text-sm leading-5">
      <p>{t('entry:offline.held', { date: dayMonth(held.date) })}</p>
      <Link
        to={held.to}
        className="press inline-flex min-h-11 shrink-0 items-center rounded-[12px] border-[1.5px] border-stroke bg-card px-3.5 font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {t('entry:offline.review')}
      </Link>
    </aside>
  )
}
