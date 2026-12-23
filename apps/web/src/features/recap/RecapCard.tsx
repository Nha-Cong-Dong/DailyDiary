import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { monthVars, type MonthString } from '@/features/timeline/monthTimeline'
import { calendarQuery, type CalendarMonth } from '@/features/timeline/useCalendar'
import type { Score } from '@/lib/catalog'
import { daysInMonth, type DateString } from '@/lib/date'
import { useT } from '@/lib/i18n'
import { BookCover } from './BookCover'
import { hideRecapNotice, recapDue, type MonthScores } from './recap'

function monthScores({ month, days }: CalendarMonth): MonthScores {
  const [y, m] = month.split('-').map(Number)
  const scores: MonthScores = Array.from({ length: daysInMonth(y, m) }, () => null)
  for (const d of days) scores[Number(d.entry_date.slice(8)) - 1] = d.score as Score
  return scores
}

/** Thẻ dẫn tới cuốn sổ của một tháng đã qua; tháng không có trang nào thì không hiện. */
export function RecapCard({ month, onLater }: { month: MonthString; onLater?: () => void }) {
  const t = useT()
  const { data } = useQuery(calendarQuery(month))
  if (!data?.days.length) return null
  return (
    <aside className="flex items-center gap-[18px] rounded-[18px] border-[1.5px] border-stroke bg-card p-4 shadow-sm">
      <BookCover month={month} scores={monthScores(data)} size="sm" className="w-[104px]" />
      <div className="flex min-w-0 flex-col items-start gap-2.5">
        <h2 className="text-lg leading-[25px] font-semibold">{t('recap:bound', monthVars(Number(month.slice(5))))}</h2>
        <div className="flex flex-wrap items-center gap-x-2">
          <Button asChild variant="secondary">
            <Link to={`/timeline/${month}`}>{t('recap:open')}</Link>
          </Button>
          {onLater ? (
            <Button variant="link" className="px-2" onClick={onLater}>
              {t('recap:later')}
            </Button>
          ) : null}
        </div>
      </div>
    </aside>
  )
}

/** Màn Hôm nay, đầu tháng: cuốn tháng trước đã đóng bìa. */
export function RecapNotice({ today }: { today: DateString }) {
  const [month, setMonth] = useState(() => recapDue(today))
  if (!month) return null
  return (
    <RecapCard
      month={month}
      onLater={() => {
        hideRecapNotice(today)
        setMonth(null)
      }}
    />
  )
}
