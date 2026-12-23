import { useQuery } from '@tanstack/react-query'
import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { BottomSheet } from '@/components/diary/BottomSheet'
import { Button } from '@/components/ui/button'
import { monthVars } from '@/features/timeline/monthTimeline'
import { calendarQuery } from '@/features/timeline/useCalendar'
import { scoreLabel, SCORES, type Score } from '@/lib/catalog'
import { useT } from '@/lib/i18n'
import { useProfile } from '@/lib/profile'
import { cn } from '@/lib/utils'
import { BookCover } from './BookCover'
import type { Book } from './recap'

const SCORE_BG: Record<Score, string> = {
  1: 'bg-score-1',
  2: 'bg-score-2',
  3: 'bg-score-3',
  4: 'bg-score-4',
  5: 'bg-score-5',
}
const HIGH_TO_LOW = [...SCORES].reverse()
/** Chiều cao từng cuốn (px) so le cho giống kệ thật, không mang dữ liệu. */
const HEIGHTS = [300, 318, 290, 324, 308, 286, 328, 320, 294, 314, 304, 324]
const isPhone = () => !(window.matchMedia?.('(min-width: 768px)').matches ?? true)
const monthNo = (book: Book) => Number(book.month.slice(5))

/**
 * Kệ sổ cả năm (canvas "Kệ sổ"): mỗi tháng một gáy, càng nhiều trang càng dày. Bấm gáy thì rút cuốn đó ra;
 * điện thoại xếp hai tầng và mở bìa trong bảng trượt. `month`: tháng đang rút (trên URL), null = cuốn mới nhất có trang.
 */
export function YearShelf({ books, month, onPick }: { books: Book[]; month: number | null; onPick: (month: number) => void }) {
  const t = useT()
  const { iconSetId } = useProfile()
  const [sheet, setSheet] = useState(false)
  // Chỉ diễn cảnh rút sổ khi người dùng vừa bấm, không khi mở màn.
  const [pulled, setPulled] = useState(false)
  const picked = books.find((b) => monthNo(b) === month) ?? books.findLast((b) => b.kind === 'done') ?? books.at(-1)
  if (!picked) return <p className="text-body text-ink-soft">{t('recap:shelf.none')}</p>
  const tiers = [books.slice(0, 6), books.slice(6)].filter((tier) => tier.length)

  function pick(book: Book) {
    onPick(monthNo(book))
    setPulled(true)
    if (isPhone()) setSheet(true)
  }

  return (
    <div className="flex flex-col gap-8 md:gap-10">
      <div role="group" aria-label={t('recap:shelf.aria')} className="flex flex-col gap-7 pt-5 md:flex-row md:gap-0">
        {tiers.map((tier, i) => (
          <div key={i} className={cn('flex min-w-0 flex-col justify-end', (books.length === 12 || i === tiers.length - 1) && 'md:grow')}>
            <div className={cn('flex items-end gap-[3px] px-1.5 md:gap-1 md:px-0.5', books.length < 12 ? i === 0 && 'md:pl-3' : i === 0 ? 'justify-center md:justify-end' : 'justify-center md:justify-start')}>
              {tier.map((book) => (
                <Spine key={book.month} book={book} selected={book === picked} onPick={() => pick(book)} />
              ))}
            </div>
            <div
              aria-hidden="true"
              className={cn(
                'relative h-3.5 rounded-[4px] border-[1.5px] border-stroke bg-tape shadow-md md:h-5',
                tiers.length > 1 && (i === 0 ? 'md:rounded-r-none md:border-r-0' : 'md:rounded-l-none md:border-l-0'),
              )}
            />
          </div>
        ))}
      </div>
      <p className="-mt-3 text-label font-normal text-ink-soft md:hidden">{t('recap:shelf.hint')}</p>

      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
        <div aria-live="polite" className="min-h-[300px] max-md:hidden">
          <Pulled key={picked.month} book={picked} animate={pulled} />
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="text-body font-semibold [font-variation-settings:normal]">{t('recap:shelf.legend')}</h2>
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm lg:flex-col">
            {HIGH_TO_LOW.map((score) => (
              <li key={score} className="flex items-center gap-2.5">
                <span aria-hidden="true" className={cn('h-[18px] w-7 rounded-[4px] border-[1.5px] border-stroke', SCORE_BG[score])} />
                {scoreLabel(iconSetId, score)}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <BottomSheet open={sheet} onOpenChange={setSheet} title={<PulledTitle book={picked} />}>
        <Pulled book={picked} inSheet />
      </BottomSheet>
    </div>
  )
}

function Spine({ book, selected, onPick }: { book: Book; selected: boolean; onPick: () => void }) {
  const t = useT()
  const m = monthNo(book)
  const counts = HIGH_TO_LOW.map((score) => ({ score, n: book.scores.filter((s) => s === score).length }))
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={t(`recap:shelf.spine.${book.kind}`, { ...monthVars(m), count: book.pages })}
      onClick={onPick}
      style={{ '--h': HEIGHTS[m - 1], width: 44 + book.pages * 1.6 } as CSSProperties}
      className={cn(
        'nums flex h-[calc(var(--h)*0.62px)] min-w-11 cursor-pointer touch-manipulation flex-col items-center justify-between overflow-hidden rounded-t-[5px] border-[1.5px] border-stroke bg-card transition-transform duration-(--dur-base) ease-out select-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transition-none md:h-[calc(var(--h)*1px)]',
        selected ? '-translate-y-3.5 md:-translate-y-5' : 'pointer-fine:hover:-translate-y-1',
        book.kind === 'writing' && 'bg-peach text-on-accent',
        book.kind === 'empty' && 'border-dashed border-ink-soft bg-transparent text-ink-soft',
      )}
    >
      <span className="py-1.5 text-lg leading-7 font-bold md:pt-2.5 md:text-[22px]">{m}</span>
      {book.kind === 'done' ? (
        <>
          <span className="flex w-full flex-1 flex-col border-y-[1.5px] border-stroke">
            {counts.map(({ score, n }) => (n ? <span key={score} className={cn('basis-0', SCORE_BG[score])} style={{ flexGrow: n }} /> : null))}
          </span>
          <span className="py-1.5 text-sm leading-5 text-ink-soft md:py-2.5">{book.pages}</span>
        </>
      ) : book.kind === 'writing' ? (
        <span className="px-1 pb-3 text-[13px] leading-[18px] font-semibold">{t('recap:shelf.writing')}</span>
      ) : null}
    </button>
  )
}

function PulledTitle({ book }: { book: Book }) {
  const t = useT()
  const vars = monthVars(monthNo(book))
  return book.pages ? t('recap:shelf.title', { ...vars, count: book.pages }) : t('recap:emptyTitle', vars)
}

/** Cuốn đang rút: bìa, vài điều trong đó và đường mở. Tháng này thì mở Dòng thời gian vì chưa đóng bìa. */
function Pulled({ book, animate = false, inSheet = false }: { book: Book; animate?: boolean; inSheet?: boolean }) {
  const t = useT()
  const { iconSetId } = useProfile()
  const vars = monthVars(monthNo(book))
  // Chuỗi ngày lấy từ backend: Year in Pixels không biết trang nào là ghi bù.
  const { data } = useQuery({ ...calendarQuery(book.month), enabled: book.pages > 0 })
  const streak = data?.stats.longest_streak ?? 0
  const good = book.scores.filter((s) => s && s >= 4).length
  return (
    <div className={cn('flex items-center gap-10', inSheet && 'flex-col gap-[18px]')}>
      {book.pages ? (
        <BookCover month={book.month} scores={book.scores} size="md" className={cn('w-[min(300px,100%)] md:w-[300px]', animate && 'animate-pull')} />
      ) : null}
      <div className={cn('flex flex-col items-start gap-3.5', inSheet && 'w-full items-stretch')}>
        {inSheet ? null : (
          <h2 className="text-heading">
            <PulledTitle book={book} />
          </h2>
        )}
        <p className="min-h-6 max-w-[44ch] text-body text-ink-soft">
          {book.kind === 'writing' ? `${t('recap:shelf.writingBody')} ` : null}
          {book.kind === 'empty' ? t('recap:emptyBody') : null}
          {streak > 1 ? `${t('recap:shelf.streak', { count: streak })} ` : null}
          {good ? t('recap:shelf.good', { count: good, four: scoreLabel(iconSetId, 4), five: scoreLabel(iconSetId, 5) }) : null}
        </p>
        <Button asChild variant="cta">
          <Link to={`/timeline/${book.month}`}>{book.kind === 'writing' ? t('recap:shelf.openCurrent') : t('recap:shelf.open', vars)}</Link>
        </Button>
      </div>
    </div>
  )
}
