import { Link, useNavigate } from 'react-router'
import { CalendarCell } from '@/components/diary/CalendarCell'
import { DayMorph } from '@/components/diary/DayMorph'
import type { Score } from '@/lib/catalog'
import { daysEndingAt, weekdayShort, type DateString } from '@/lib/date'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { RecentDaysData } from '../useRecentDays'

type WeekStripProps = {
  today: DateString
  iconSetId: string
  /** Điểm và sub icon của hôm nay; null khi chưa chấm. */
  todayScore: Score | null
  todaySub: string | null
  /** Ngày bắt đầu dùng Jotly: ngày trống trước đó để trơn, không mời ghi bù. */
  joined: DateString
  /** Người dùng vừa chấm trên màn này: đóng dấu vào ô hôm nay. Mở lại trang đã ghi thì đứng yên. */
  stamp: boolean
  /** Đang mở hướng dẫn: đợi màn hình phóng tới ô hôm nay rồi mới đóng dấu. */
  stampLate?: boolean
  recent?: RecentDaysData
}

/**
 * Bảy ngày qua kèm chuỗi, nằm ngay dưới hàng chấm điểm để luôn thấy ô hôm nay nhận con dấu. Ngày đã ghi mở trang ngày;
 * ngày trống chạm để ghi bù.
 */
export function WeekStrip({ today, iconSetId, todayScore, todaySub, joined, stamp, stampLate, recent }: WeekStripProps) {
  const t = useT()
  const navigate = useNavigate()
  const done = todayScore !== null
  // Dữ liệu tải lại sau khi lưu đã gồm hôm nay; trước đó thì tự cộng.
  const before = recent ? recent.streak - (recent.todayRecorded ? 1 : 0) : 0
  const streak = Math.max(0, before) + (done ? 1 : 0)
  const text = !recent
    ? null
    : done
      ? t(streak === 1 ? 'entry:weekStrip.started' : 'entry:weekStrip.kept', { count: streak })
      : streak
        ? t('entry:weekStrip.keep', { count: streak, next: streak + 1 })
        : t(recent.last ? 'entry:weekStrip.restart' : 'entry:weekStrip.first')

  return (
    <section
      aria-label={t('entry:weekStrip.aria')}
      className="flex flex-col gap-3 rounded-[20px] border-[1.5px] border-stroke bg-card px-3 pt-3 pb-1 md:px-5 md:pt-4"
    >
      <p className="flex min-h-10 items-center gap-2.5 px-0.5 text-sm leading-5">
        {recent && streak ? (
          <span key={streak} className={cn('text-[34px] leading-10 font-bold nums', stamp && done && 'animate-count')}>
            {streak}
          </span>
        ) : null}
        <span>{text}</span>
      </p>
      <div role="list" aria-label={t('entry:weekStrip.daysAria')} className="grid grid-cols-7 gap-1 md:gap-2">
        {daysEndingAt(today, 7).map((date) => {
          const isToday = date === today
          const past = recent?.days[date]
          const score = isToday ? todayScore : (past?.score ?? null)
          const blank = !isToday && !score && date < joined
          const [, m, d] = date.split('-').map(Number)
          const label = [
            t('entry:fmt.dayMonth', { d, m }),
            isToday ? t('entry:weekStrip.cellToday') : null,
            score
              ? t('entry:weekStrip.cellScore', { score })
              : blank
                ? null
                : t(isToday ? 'entry:weekStrip.cellNotRated' : 'entry:weekStrip.cellMissing'),
          ]
            .filter(Boolean)
            .join(' · ')
          const hit = isToday && stamp && done
          const late = stampLate && 'motion-safe:[animation-delay:var(--dur-morph)]'
          const cell = (
            <CalendarCell
              // Đổi điểm thì đóng dấu lại.
              key={isToday ? `today-${score}` : date}
              day={d}
              weekday={weekdayShort(date)}
              score={score}
              subIcon={isToday ? todaySub : past?.sub_icon}
              iconSetId={iconSetId}
              state={isToday ? 'today' : blank ? 'future' : 'past'}
              label={label}
              onClick={
                blank || (isToday && !score) ? undefined : () => navigate(score ? `/day/${date}` : `/day/${date}/backfill`)
              }
              className={cn('w-full', hit && 'animate-cell-hit', hit && late)}
              iconClassName={hit ? cn('animate-stamp-down', late) : undefined}
            />
          )
          return (
            <div key={date} role="listitem" data-tour={isToday ? 'week' : undefined}>
              {isToday ? <DayMorph date={date}>{cell}</DayMorph> : cell}
            </div>
          )
        })}
      </div>
      <Link to="/timeline" className="link-underline inline-flex min-h-11 items-center self-start px-0.5 text-sm font-medium">
        {t('entry:weekStrip.viewTimeline')}
      </Link>
    </section>
  )
}
