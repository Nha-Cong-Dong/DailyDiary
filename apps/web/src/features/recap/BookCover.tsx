import { monthVars, type MonthString } from '@/features/timeline/monthTimeline'
import { scoreLabel, SCORES, type Score } from '@/lib/catalog'
import { useT } from '@/lib/i18n'
import { useProfile } from '@/lib/profile'
import { cn } from '@/lib/utils'
import { coverTiles, pageCount, type MonthScores } from './recap'

/** Một ô 40×40 của bìa: hình đầy dần theo điểm, nên không chỉ dựa vào màu. */
function Tile({ score, turn = 0 }: { score: Score | null; turn?: number }) {
  const rotate = `rotate(${turn * 90} 20 20)`
  switch (score) {
    case null:
      return <path d="M16 20h8" className="stroke-ink-faint" />
    case 1:
      return <path d="M0 40V24a16 16 0 0 1 16 16z" transform={rotate} className="fill-score-1" />
    case 2:
      return <path d="M4 40a16 16 0 0 1 32 0z" transform={rotate} className="fill-score-2" />
    case 3:
      return <path d="M0 40V0a40 40 0 0 1 40 40z" transform={rotate} className="fill-score-3" />
    case 4:
      return <path d="M0 0h20a20 20 0 0 1 20 20v20H20A20 20 0 0 1 0 20z" transform={rotate} className="fill-score-4" />
    case 5:
      return (
        <>
          <rect width="40" height="40" className="fill-score-5" />
          <path
            d="M20 20C8 16 8 4 20 3C32 4 32 16 20 20zM20 20C24 8 36 8 37 20C36 32 24 32 20 20zM20 20C32 24 32 36 20 37C8 36 8 24 20 20zM20 20C16 32 4 32 3 20C4 8 16 8 20 20z"
            className="fill-paper"
          />
          <circle cx="20" cy="20" r="3" className="fill-ink" />
        </>
      )
  }
}

const drawing = 'block fill-none stroke-stroke stroke-[1.25] [&_*]:[vector-effect:non-scaling-stroke]'

const SIZES = {
  lg: { spine: 'w-[22px] md:w-[30px]', head: 'px-5 py-4 md:px-6 md:py-5', title: 'text-[32px] leading-[38px] md:text-[42px] md:leading-[50px]', shadow: 'shadow-lg', columns: 5 },
  md: { spine: 'w-[22px]', head: 'px-[18px] py-4', title: 'text-[28px] leading-[34px]', shadow: 'shadow-lg', columns: 7 },
  sm: { spine: 'w-2', head: 'px-2 py-1', title: 'text-label', shadow: 'shadow-sm', columns: 6 },
}

/** Bìa cuốn sổ của một tháng, vẽ từ điểm từng ngày. Đặt chiều rộng bằng className. */
export function BookCover({ month, scores, size, sub, className }: { month: MonthString; scores: MonthScores; size: keyof typeof SIZES; sub?: string; className?: string }) {
  const t = useT()
  const s = SIZES[size]
  const { tiles, columns } = coverTiles(scores, s.columns)
  const rows = Math.ceil(tiles.length / columns)
  return (
    <div className={cn('flex shrink-0 overflow-hidden rounded-l-[6px] rounded-r-[16px] border-[1.5px] border-stroke bg-paper', s.shadow, className)}>
      <span aria-hidden="true" className={cn('shrink-0 border-r-[1.5px] border-stroke bg-lavender', s.spine)} />
      <div className="min-w-0 flex-1">
        <div aria-hidden="true" className={cn('border-b-[1.5px] border-stroke bg-card', s.head)}>
          <p className={cn("font-bold tracking-[-0.015em] [font-variation-settings:'FLAR'_100]", s.title)}>
            {t('recap:month', monthVars(Number(month.slice(5))))}
          </p>
          {sub ? <p className="text-body text-ink-soft">{sub}</p> : null}
        </div>
        <svg role="img" aria-label={t('recap:cover', { count: pageCount(scores) })} viewBox={`0 0 ${columns * 40} ${rows * 40}`} className={cn('w-full', drawing)}>
          {tiles.map((score, i) => (
            <g key={i} transform={`translate(${(i % columns) * 40} ${Math.floor(i / columns) * 40})`}>
              <Tile score={score} turn={(i * 7) % 4} />
            </g>
          ))}
        </svg>
      </div>
    </div>
  )
}

/** Chú thích năm hình trên bìa, theo tên mức của bộ biểu tượng đang dùng. */
export function CoverLegend({ className }: { className?: string }) {
  const { iconSetId } = useProfile()
  return (
    <ul className={cn('flex flex-wrap gap-x-5 gap-y-2 text-sm', className)}>
      {SCORES.map((score) => (
        <li key={score} className="flex items-center gap-2">
          <svg aria-hidden="true" viewBox="-1 -1 42 42" className={cn('size-[26px]', drawing)}>
            <Tile score={score} />
          </svg>
          {scoreLabel(iconSetId, score)}
        </li>
      ))}
    </ul>
  )
}
