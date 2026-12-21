import { cn } from '@/lib/utils'
import { SCORES, scoreLabel, type Score } from '@/lib/catalog'
import { ScoreIcon } from './ScoreIcon'
import { useT } from '@/lib/i18n'

type ScorePickerProps = {
  iconSetId: string
  value: Score | null
  onChange: (score: Score) => void
  /** Chữ dưới icon: số điểm (form đầy đủ), tên mức (màn Hôm nay) hoặc không có (landing, thông báo). */
  caption?: 'number' | 'label' | 'none'
  /** Class cho icon, ví dụ đổi cỡ theo màn hình (mặc định 40 px). */
  iconClassName?: string
  /** Class cho từng nút, ví dụ chiều cao riêng trên điện thoại. */
  itemClassName?: string
  className?: string
}

/**
 * Năm nút chấm điểm 1–5. Mỗi nút viền mực, bóng cứng 2px; ấn thì lún hết bóng, mục đang chọn giữ thế lún, nền
 * lavender-soft. Đặt trong <fieldset><legend> (hoặc role="group" + aria-label) để có nhãn nhóm.
 * Mỗi nút có `data-score`, để lib/flyTo tìm icon vừa chọn: `root.querySelector('[data-score="4"] svg')`.
 */
export function ScorePicker({
  iconSetId,
  value,
  onChange,
  caption = 'number',
  iconClassName,
  itemClassName,
  className,
}: ScorePickerProps) {
  const t = useT()
  return (
    <div className={cn('grid grid-cols-5 gap-2 sm:gap-3', className)}>
      {SCORES.map((score) => {
        const on = value === score
        const label = scoreLabel(iconSetId, score)
        return (
          <button
            key={score}
            type="button"
            aria-label={t('components:score.aria', { score, label })}
            aria-pressed={on}
            data-score={score}
            onClick={() => onChange(score)}
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border-[1.5px] border-stroke text-ink outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus',
              caption === 'number' ? 'h-[92px]' : caption === 'label' ? 'min-h-20 pt-3.5 pb-2.5' : 'h-[72px]',
              on
                ? 'sunk bg-lavender-soft'
                : 'lift-sm bg-card shadow-sm',
              itemClassName,
            )}
          >
            <ScoreIcon
              iconSetId={iconSetId}
              score={score}
              size={40}
              className={iconClassName}
            />
            {caption === 'number' ? <span className="text-label nums">{score}</span> : null}
            {caption === 'label' ? (
              <span aria-hidden="true" className="px-0.5 text-center text-[11px] leading-[14px] font-medium min-[400px]:text-label min-[400px]:font-medium">
                {label}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
