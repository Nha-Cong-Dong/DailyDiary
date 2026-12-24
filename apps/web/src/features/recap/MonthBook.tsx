import { useQueries } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate } from 'react-router'
import { ScoreIcon } from '@/components/diary/ScoreIcon'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { BackLink, PhoneBar, phoneIconButton } from '@/features/entry/components/EntryFormParts'
import { dayQuery } from '@/features/entry/useDay'
import { addMonths, buildMonth, isMonth, monthOf, monthVars, writePath, type MonthString } from '@/features/timeline/monthTimeline'
import { useCalendar } from '@/features/timeline/useCalendar'
import { useMonth } from '@/features/timeline/useMonth'
import { scoreLabel } from '@/lib/catalog'
import { todayIn, useNow, type DateString } from '@/lib/date'
import { useT } from '@/lib/i18n'
import { useProfile } from '@/lib/profile'
import { BookCover, CoverLegend } from './BookCover'
import { CoverImageDialog } from './CoverImageDialog'
import { hideRecapNotice, highlight, isFewPages, longestSpan, photoDays } from './recap'

/** Tổng kết một tháng đã qua, trình bày như một cuốn sổ đã đóng bìa (canvas "Kệ sổ"). Tháng này chưa đóng bìa nên về Dòng thời gian. */
export function MonthBook({ month }: { month: string }) {
  const { timeZone } = useProfile()
  const today = todayIn(timeZone, useNow())
  if (!isMonth(month) || month >= monthOf(today)) return <Navigate to="/timeline" replace />
  return <Book month={month} today={today} />
}

function Fact({ mark, children }: { mark: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-h-[72px] grid-cols-[72px_minmax(0,1fr)] items-center gap-4 md:grid-cols-[88px_minmax(0,1fr)]">
      <div className="flex justify-center">{mark}</div>
      <div>{children}</div>
    </div>
  )
}

function Book({ month, today }: { month: MonthString; today: DateString }) {
  const t = useT()
  const { iconSetId } = useProfile()
  const entries = useMonth(month, today)
  const calendar = useCalendar(month)
  const [saving, setSaving] = useState(false)
  // Chỉ cuốn vừa đóng bìa mới tắt thẻ ở Hôm nay; mở cuốn cũ hơn thì không đụng tới.
  const latest = month === addMonths(monthOf(today), -1)
  useEffect(() => {
    if (latest) hideRecapNotice(month)
  }, [latest, month])

  // Đang đổi tháng thì hook còn giữ dữ liệu tháng cũ: coi như đang tải, không gắn nhầm tên tháng.
  const ready = entries.data?.month === month && calendar.data?.month === month
  if (!ready) {
    if (entries.isError || calendar.isError)
      return (
        <Alert variant="destructive">
          <AlertDescription>{t('recap:error')}</AlertDescription>
        </Alert>
      )
    return (
      <div role="status" className="flex flex-col gap-7">
        <span className="sr-only">{t('recap:loading')}</span>
        <span aria-hidden="true" className="skeleton h-10 w-72" />
        <span aria-hidden="true" className="skeleton h-[480px]" />
      </div>
    )
  }

  const vars = monthVars(Number(month.slice(5)))
  const data = buildMonth(month, entries.data.entries, today, entries.data.joined)
  const scores = data.days.map((d) => d.entry?.score ?? null)
  const few = isFewPages(scores)
  // Gợi ý ghi bù ngày gần nhất còn trống.
  const missing = few ? data.days.findLast((d) => d.kind === 'missing') : undefined
  const backfill = missing ? (
    <Button asChild variant={data.recorded ? 'secondary' : 'cta'}>
      <Link to={writePath(missing.date)}>{t('recap:backfill')}</Link>
    </Button>
  ) : null
  const saveImage = data.recorded ? (
    <Button variant="cta" onClick={() => setSaving(true)}>
      {t('recap:image.title')}
    </Button>
  ) : null
  const span = longestSpan(calendar.data.days)
  const best = highlight(entries.data.entries)
  const dayLabel = (date: DateString) => t('recap:day', { ...vars, day: Number(date.slice(8)) })

  return (
    <div className="flex flex-col gap-6 md:gap-7">
      <PhoneBar
        start={
          <Link to={`/timeline?m=${month}`} aria-label={t('recap:back', vars)} className={phoneIconButton}>
            <ArrowLeft className="size-[22px]" aria-hidden="true" />
          </Link>
        }
        title={t('recap:phoneTitle')}
      />
      <div className="flex flex-col gap-1">
        <BackLink to={`/timeline?m=${month}`} className="-ml-2 max-md:hidden">
          {t('recap:back', vars)}
        </BackLink>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-title">{data.recorded ? t('recap:bound', vars) : t('recap:emptyTitle', vars)}</h1>
          <div className="flex flex-wrap gap-3 max-md:hidden">
            {saveImage}
            {data.recorded ? backfill : null}
            <ShelfLink month={month} />
          </div>
        </div>
      </div>

      {data.recorded ? (
        <>
          <div className="grid items-stretch gap-6 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-10">
            <BookCover
              month={month}
              scores={scores}
              size="lg"
              sub={t('recap:coverSub', { year: month.slice(0, 4), count: data.recorded })}
              className="w-[min(300px,100%)] self-start justify-self-center md:w-[400px]"
            />
            <section
              aria-labelledby="inside-h"
              className="flex min-w-0 flex-col justify-between gap-4 md:gap-5 md:rounded-l-[6px] md:rounded-r-[20px] md:border-[1.5px] md:border-stroke md:bg-card md:p-8 md:shadow-lg"
            >
              <h2 id="inside-h" className="text-heading max-md:sr-only">
                {t('recap:inside')}
              </h2>
              <Fact mark={<span className="nums font-heading text-[48px] leading-[56px] font-bold">{data.recorded}</span>}>
                <p className="text-reading">
                  {t('recap:written', { count: data.recorded })}
                  {data.photos ? ` ${t('recap:photos', { count: data.photos })}` : null}
                </p>
                {span && span.length > 1 ? (
                  <p className="text-body text-ink-soft">
                    {t('recap:span', { ...vars, count: span.length, from: Number(span.from.slice(8)), to: Number(span.to.slice(8)) })}
                  </p>
                ) : null}
              </Fact>
              {best ? (
                <Fact mark={<ScoreIcon iconSetId={iconSetId} score={best.score} size={64} />}>
                  <p className="text-reading">{t('recap:best', { label: scoreLabel(iconSetId, best.score) })}</p>
                  <Link to={`/day/${best.entry_date}`} className="link-underline inline-flex min-h-11 max-w-full items-center text-body font-semibold">
                    <span className="truncate">{best.title?.trim() || dayLabel(best.entry_date)}</span>
                  </Link>
                  {best.title?.trim() ? <p className="text-body text-ink-soft">{dayLabel(best.entry_date)}</p> : null}
                </Fact>
              ) : null}
              <MonthPhotos days={photoDays(entries.data.entries)} label={dayLabel} />
              {data.keywords.length ? (
                <div className="flex flex-col gap-2">
                  <h3 className="text-body font-normal text-ink-soft">{t('recap:keywords')}</h3>
                  <ul className="flex flex-wrap gap-2">
                    {data.keywords.slice(0, 4).map((k) => (
                      <li key={k.label} className="max-w-full">
                        {/* Từ khóa đi qua state của router, không lên URL (Project_Specs F-05). */}
                        <Link
                          to="/search"
                          state={{ q: k.label }}
                          className="press inline-flex min-h-11 max-w-full items-center rounded-[10px] border-[1.5px] border-stroke bg-paper px-3 text-[15px] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
                        >
                          <span className="truncate">{k.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <p className="text-body text-ink-soft">{few ? t('recap:legendFew') : t('recap:legend')}</p>
            <CoverLegend />
          </div>
        </>
      ) : (
        <div className="grid items-center gap-6 md:grid-cols-[300px_minmax(0,1fr)] md:gap-14">
          <div aria-hidden="true" className="h-[260px] rounded-l-[6px] rounded-r-[16px] border-[1.5px] border-dashed border-ink-soft px-8 py-6 text-[32px] leading-[38px] font-bold text-ink-soft md:h-[380px]">
            {t('recap:month', vars)}
          </div>
          <div className="flex flex-col items-start gap-5">
            <p className="text-reading text-ink-soft">{t('recap:emptyBody')}</p>
            {backfill}
          </div>
        </div>
      )}
      <div className="flex flex-col gap-3 md:hidden">
        {saveImage}
        {data.recorded ? backfill : null}
        <ShelfLink month={month} />
      </div>
      <CoverImageDialog month={month} scores={scores} open={saving} onOpenChange={setSaving} />
    </div>
  )
}

function ShelfLink({ month }: { month: MonthString }) {
  const t = useT()
  return (
    <Button asChild variant="secondary">
      <Link to={`/pixels?view=shelf&y=${month.slice(0, 4)}&m=${Number(month.slice(5))}`}>{t('recap:onShelf')}</Link>
    </Button>
  )
}

/** Ảnh đầu của tối đa ba ngày; kho ảnh chưa có link thì ẩn. */
function MonthPhotos({ days, label }: { days: DateString[]; label: (date: DateString) => string }) {
  const t = useT()
  const results = useQueries({ queries: days.map(dayQuery) })
  const shown = days.flatMap((date, i) => {
    const src = results[i].data?.photos[0]?.thumbUrl
    return src || results[i].isPending ? [{ date, src }] : []
  })
  if (!shown.length) return null
  return (
    <ul className="grid grid-cols-3 gap-2 md:gap-3">
      {shown.map(({ date, src }) => (
        <li key={date}>
          {src ? (
            <Link
              to={`/day/${date}`}
              className="press block overflow-hidden rounded-[8px] border-[1.5px] border-stroke focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <img src={src} alt={t('recap:photoAlt', { date: label(date) })} decoding="async" className="h-24 w-full object-cover md:h-[118px]" />
            </Link>
          ) : (
            <span aria-hidden="true" className="skeleton block h-[99px] md:h-[121px]" />
          )}
        </li>
      ))}
    </ul>
  )
}
