import { monthVars, type MonthString } from '@/features/timeline/monthTimeline'
import { scoreLabel, SCORES, type Score } from '@/lib/catalog'
import { useT } from '@/lib/i18n'
import { useProfile } from '@/lib/profile'
import { cn } from '@/lib/utils'
import { coverTiles, pageCount, type MonthScores } from './recap'
import { TILE_SHAPES, tileTurn } from './tiles'

/** Một ô 40×40 của bìa: hình đầy dần theo điểm, nên không chỉ dựa vào màu. */
function Tile({ score, turn = 0 }: { score: Score | null; turn?: number }) {
  if (score === null) return <path d="M16 20h8" className="stroke-ink-faint" />
  return (
    <g transform={`rotate(${turn * 90} 20 20)`}>
      {TILE_SHAPES[score].map(({ d, fill }) => (
        <path key={fill} d={d} style={{ fill: `var(--${fill})` }} />
      ))}
    </g>
  )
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
              <Tile score={score} turn={score ? tileTurn(score, i) : 0} />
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
