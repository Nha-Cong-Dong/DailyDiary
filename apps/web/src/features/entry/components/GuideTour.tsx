import { X } from 'lucide-react'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { TourStep } from '../tour'

type Box = { x: number; y: number; w: number; h: number }

const PAD = 8
const GAP = 14
const CARD_W = 340
const RADIUS = 18

/** Phần tử đang hiện: mục điều hướng có hai bản (thanh trên máy tính, thanh dưới điện thoại). */
function visibleTarget(step: TourStep): HTMLElement | null {
  const all = Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${step}"]`))
  return all.find((el) => el.getBoundingClientRect().width > 0) ?? null
}

/** Cả màn trừ một lỗ bo góc. clip-path cũng cắt vùng nhận chạm, nên phần trong lỗ bấm được. */
function dimmedExcept({ x, y, w, h }: Box): string {
  const r = Math.min(RADIUS, w / 2, h / 2)
  const hole =
    `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}` +
    `H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`
  return `path(evenodd, "M0 0H${window.innerWidth}V${window.innerHeight}H0Z${hole}")`
}

type GuideTourProps = {
  steps: readonly TourStep[]
  step: TourStep
  /** Bước chấm điểm khi hôm nay chưa ghi: chờ người dùng tự chạm một mức, không có nút Tiếp. */
  waiting: boolean
  onStep: (step: TourStep) => void
  onClose: () => void
}

/** Hướng dẫn lần đầu: tối màn hình, chiếu sáng từng chỗ. Người dùng tự chấm điểm thật ở bước đầu cho dễ nhớ. */
export function GuideTour({ steps, step, waiting, onStep, onClose }: GuideTourProps) {
  const t = useT()
  const id = useId()
  const card = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState<Box | null>(null)
  const index = steps.indexOf(step)
  const last = index === steps.length - 1

  // Khóa cuộn; giữ chỗ thanh cuộn để trang không nhảy ngang.
  useLayoutEffect(() => {
    const { style, clientWidth } = document.documentElement
    const before = { overflow: style.overflow, scrollbarGutter: style.scrollbarGutter }
    if (window.innerWidth > clientWidth) style.scrollbarGutter = 'stable'
    style.overflow = 'hidden'
    return () => void Object.assign(style, before)
  }, [])

  // Trang phía sau không bấm, không Tab vào được, trừ lúc chờ chấm điểm.
  useEffect(() => {
    const root = document.getElementById('root')
    if (!root || waiting) return
    root.inert = true
    return () => {
      root.inert = false
    }
  }, [waiting])

  useLayoutEffect(() => {
    const target = visibleTarget(step)
    // Mục điều hướng nằm cố định trên màn; phần trong trang thì cuộn lên ngay dưới thanh trên để chừa chỗ cho thẻ.
    if (target && !target.closest('nav')) window.scrollTo(0, window.scrollY + target.getBoundingClientRect().top - 84)
    const measure = () => {
      const r = target?.getBoundingClientRect()
      setBox(r ? { x: r.left - PAD, y: r.top - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2 } : null)
    }
    measure()
    const observer = new ResizeObserver(measure)
    if (target) observer.observe(target)
    observer.observe(document.documentElement)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [step])

  useEffect(() => card.current?.focus({ preventScroll: true }), [step])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const vw = window.innerWidth
  const vh = window.innerHeight
  const below = box ? vh - box.y - box.h : 0
  const place = !box ? { bottom: 16 } : below >= box.y ? { top: box.y + box.h + GAP } : { bottom: vh - box.y + GAP }
  const left = box && vw >= 768 ? Math.min(Math.max(box.x + box.w / 2 - CARD_W / 2, 16), vw - CARD_W - 16) : 16

  return createPortal(
    <div className="fixed inset-0 z-[70] pointer-events-none">
      <div
        aria-hidden="true"
        className="pointer-events-auto absolute inset-0 animate-fade bg-[rgb(20_17_13/0.72)] transition-[clip-path] duration-(--dur-base) ease-out motion-reduce:transition-none"
        style={box ? { clipPath: dimmedExcept(box) } : undefined}
      />
      {box ? (
        <div
          key={`ring-${step}`}
          aria-hidden="true"
          className="absolute animate-fade border-[3px] border-peach"
          style={{ left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: RADIUS }}
        />
      ) : null}
      <div
        key={step}
        ref={card}
        role="dialog"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-text`}
        tabIndex={-1}
        className="pointer-events-auto absolute flex animate-rise flex-col gap-2 rounded-[20px] border-[1.5px] border-stroke bg-card p-4 text-ink shadow-md outline-none"
        style={{ ...place, left, width: vw >= 768 ? CARD_W : vw - 32 }}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id={`${id}-title`} className="pt-1.5 text-lg leading-[26px] font-semibold text-balance">
            {t(`entry:tour.${step}.title`)}
          </h2>
          <Button variant="ghost" size="icon" className="-mt-1 -mr-1 shrink-0" aria-label={t('entry:tour.skip')} onClick={onClose}>
            <X aria-hidden="true" />
          </Button>
        </div>
        <p id={`${id}-text`} className="text-body leading-6 text-ink-soft">
          {t(`entry:tour.${step}.text`)}
        </p>
        <div className="mt-1 flex min-h-11 items-center gap-2">
          <span className="sr-only">{t('entry:tour.progress', { n: index + 1, total: steps.length })}</span>
          <span aria-hidden="true" className="flex flex-1 gap-1.5">
            {steps.map((s, i) => (
              <span key={s} className={cn('size-2.5 rounded-full border-[1.5px] border-stroke', i <= index && 'bg-peach')} />
            ))}
          </span>
          {index > 0 ? (
            <Button variant="ghost" className="h-11" onClick={() => onStep(steps[index - 1])}>
              {t('entry:tour.back')}
            </Button>
          ) : null}
          {waiting ? (
            <span className="text-sm font-semibold">{t('entry:tour.waiting')}</span>
          ) : (
            <Button className="h-11" onClick={() => (last ? onClose() : onStep(steps[index + 1]))}>
              {t(last ? 'entry:tour.done' : 'entry:tour.next')}
            </Button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
