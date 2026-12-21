import { Link } from 'react-router'
import { useDay } from '@/features/entry/useDay'
import { scoreLabel } from '@/lib/catalog'
import { sameDayLastYear } from '@/lib/date'
import { useT } from '@/lib/i18n'
import { useProfile } from '@/lib/profile'

/** "Ngày này năm trước": thẻ nudge giữ chân, chỉ hiện khi có mục cùng ngày năm ngoái. */
export function LastYearCard({ today }: { today: string }) {
  const tr = useT()
  const { iconSetId } = useProfile()
  const yearAgo = sameDayLastYear(today)
  const { data } = useDay(yearAgo)
  if (!data) return null
  const title = data.title?.trim() || data.content?.trim().slice(0, 80) || tr('timeline:lastYear.noContent')
  return (
    <div className="animate-rise flex flex-wrap items-center justify-between gap-3 rounded-[20px] border-[1.5px] border-stroke bg-card p-4">
      <div className="min-w-0">
        <h2 className="text-sm font-semibold">{tr('timeline:lastYear.heading')}</h2>
        <p className="text-label text-ink-soft">
          {tr('timeline:lastYear.body', { label: scoreLabel(iconSetId, data.score), title })}
        </p>
      </div>
      <Link to={`/day/${yearAgo}`} className="press shrink-0 rounded-[12px] border-[1.5px] border-stroke bg-secondary px-3.5 py-2 text-sm font-semibold">
        {tr('timeline:lastYear.open')}
      </Link>
    </div>
  )
}
