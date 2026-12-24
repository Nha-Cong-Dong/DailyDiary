import { UserPlus, X } from 'lucide-react'
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { PixelCell } from '@/components/diary/PixelCell'
import { ScoreIcon } from '@/components/diary/ScoreIcon'
import { Avatar } from '@/components/layout/Avatar'
import { LogoMark } from '@/components/layout/Logo'
import { Button } from '@/components/ui/button'
import type { Score } from '@/lib/catalog'
import { useT } from '@/lib/i18n'
import { DUR, EASE_MOVE, prefersReducedMotion } from '@/lib/motion'
import { useProfile } from '@/lib/profile'
import { cn } from '@/lib/utils'
import { aimCamera, aimPhone, around, GAP, type Box, type TourStep } from '../tour'

const CARD_W = 360
const RADIUS = 18
/** Điện thoại: vùng sáng đi xa, chậm hơn để mắt theo kịp. */
const PHONE_TRAVEL = 500

/** Cùng mốc `md` với thanh tab dưới (AppNav). */
const isPhone = () => !(window.matchMedia?.('(min-width: 768px)').matches ?? true)

/** Phần tử đang hiện: mục điều hướng có hai bản (thanh trên máy tính, thanh dưới điện thoại). */
function visibleTarget(step: TourStep): HTMLElement | null {
  const all = Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${step}"]`))
  return all.find((el) => el.getBoundingClientRect().width > 0) ?? null
}

/**
 * Vùng được phóng khi chỉ vào `target`. Không phóng cả #root: transform ở đó làm thanh tab `fixed` rơi xuống cuối trang.
 */
function surfaceOf(target: HTMLElement): HTMLElement | null {
  return target.closest<HTMLElement>('main, header') ?? target.closest<HTMLElement>('nav')
}

/** Khung của vùng phóng và target lúc CHƯA phóng, tính ngược từ transform đang chạy (origin 0 0) nên đo lúc nào cũng đúng. */
function restingBoxes(surface: HTMLElement, target: HTMLElement): { surface: Box; target: Box } {
  const now = getComputedStyle(surface).transform
  const m = now && now !== 'none' ? new DOMMatrix(now) : { a: 1, e: 0, f: 0 }
  const s = surface.getBoundingClientRect()
  const r = target.getBoundingClientRect()
  const x = s.left - m.e
  const y = s.top - m.f
  return {
    surface: { x, y, w: s.width / m.a, h: s.height / m.a },
    target: { x: x + (r.left - s.left) / m.a, y: y + (r.top - s.top) / m.a, w: r.width / m.a, h: r.height / m.a },
  }
}

/** Trả vùng về chỗ cũ rồi gỡ sạch style đã gắn. */
function release(surface: HTMLElement) {
  surface.style.transform = ''
  window.setTimeout(() => {
    if (surface.style.transform) return // vừa được phóng lại
    surface.style.transition = ''
    surface.style.transformOrigin = ''
  }, PHONE_TRAVEL)
}

/** Cả màn trừ một lỗ bo góc. clip-path cũng cắt vùng nhận chạm, nên phần trong lỗ bấm được. */
function maskExcept(hole: Box | null): string {
  const { x, y, w, h } = hole ?? { x: window.innerWidth / 2, y: window.innerHeight / 2, w: 0, h: 0 }
  const r = Math.min(RADIUS, w / 2, h / 2)
  const path =
    `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}` +
    `H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`
  return `path(evenodd, "M0 0H${window.innerWidth}V${window.innerHeight}H0Z${path}")`
}

const WEEK: Score[] = [3, 4, 2, 5, 4]
const YEAR: (Score | null)[] = [3, 4, 4, 2, 5, 3, null, 4, 1, 3, 4, 5, 5, 3, 2, 4, 3, 3, null, 5, 4, 2, 3, 4, 5, 4, 3, 1, 2, 4, 4, 5, 3, 4, 3, 5]

/** Hình minh họa cho các trang mà người mới chưa mở lần nào. */
function Preview({ step }: { step: TourStep }) {
  const { displayName, avatarUrl, iconSetId } = useProfile()
  if (step === 'welcome') return <LogoMark size={52} />
  if (step === 'timeline')
    return (
      <div aria-hidden="true" className="flex gap-1.5">
        {WEEK.map((score, i) => (
          <span key={i} className="flex flex-1 justify-center rounded-md border-[1.5px] border-stroke bg-paper py-1.5">
            <ScoreIcon iconSetId={iconSetId} score={score} size={32} />
          </span>
        ))}
      </div>
    )
  if (step === 'pixels')
    return (
      <div aria-hidden="true" className="grid grid-cols-12 gap-1">
        {YEAR.map((score, i) => (
          <PixelCell key={i} score={score} state="past" label="" />
        ))}
      </div>
    )
  if (step === 'social')
    return (
      <div aria-hidden="true" className="flex">
        <Avatar name={displayName} src={avatarUrl} size={48} />
        <span className="-ml-2 inline-flex size-12 items-center justify-center rounded-full border-[1.5px] border-dashed border-stroke bg-sage-soft">
          <UserPlus className="size-5" />
        </span>
      </div>
    )
  return null
}

type GuideTourProps = {
  steps: readonly TourStep[]
  step: TourStep
  /** Bước chấm điểm khi hôm nay chưa ghi: chờ người dùng tự chạm một mức, không có nút Tiếp. */
  waiting: boolean
  onStep: (step: TourStep) => void
  onClose: () => void
}

/**
 * Hướng dẫn lần đầu: máy tính phóng vào từng chỗ, điện thoại giữ đúng cỡ và chỉ dời vùng sáng; phần còn lại chuyển xám
 * và tối đi. Người dùng tự chấm điểm thật ở bước đầu cho dễ nhớ. Phóng và dời bằng transform trên vùng chứa chỗ đó; lỗ sáng chạy cùng thời lượng và đường cong nên luôn khớp.
 */
export function GuideTour({ steps, step, waiting, onStep, onClose }: GuideTourProps) {
  const t = useT()
  const id = useId()
  const card = useRef<HTMLDivElement>(null)
  const zoomed = useRef<HTMLElement | null>(null)
  const [hole, setHole] = useState<Box | null>(null)
  /** Điện thoại, đang chỉ vào thanh tab: mục thứ mấy. */
  const [tab, setTab] = useState<number | null>(null)
  const index = steps.indexOf(step)
  const last = index === steps.length - 1
  // Thẻ chào không tính là một bước.
  const skip = steps[0] === 'welcome' ? 1 : 0
  const touchable = step === 'score'

  const holdSurface = useCallback((next: HTMLElement | null) => {
    if (zoomed.current && zoomed.current !== next) release(zoomed.current)
    zoomed.current = next
  }, [])
  useLayoutEffect(() => () => holdSurface(null), [holdSurface])

  // Khóa cuộn; giữ chỗ thanh cuộn để trang không nhảy ngang.
  useLayoutEffect(() => {
    const { style, clientWidth } = document.documentElement
    const before = { overflow: style.overflow, scrollbarGutter: style.scrollbarGutter }
    if (window.innerWidth > clientWidth) style.scrollbarGutter = 'stable'
    style.overflow = 'hidden'
    return () => void Object.assign(style, before)
  }, [])

  // Trang phía sau không bấm, không Tab vào được, trừ bước chấm điểm.
  useEffect(() => {
    const root = document.getElementById('root')
    if (!root || touchable) return
    root.inert = true
    return () => {
      root.inert = false
    }
  }, [touchable])

  useLayoutEffect(() => {
    const target = visibleTarget(step)
    const surface = target && surfaceOf(target)
    const aim = () => {
      const phone = isPhone()
      const item = phone && surface?.matches('nav') ? target?.closest('li') : null
      setTab(item?.parentElement ? Array.from(item.parentElement.children).indexOf(item) + 1 : null)
      if (!target || !surface) {
        holdSurface(null)
        return setHole(null)
      }
      const boxes = restingBoxes(surface, target)
      // Thanh tab luôn ở trên màn: trang đứng yên, chỉ vùng sáng đi xuống.
      if (item) return setHole(around(boxes.target))
      holdSurface(surface)
      const reduced = prefersReducedMotion()
      const cardH = card.current?.offsetHeight ?? 0
      const cam = phone
        ? {
            scale: 1,
            tx: 0,
            ...aimPhone({
              target: boxes.target,
              viewH: window.innerHeight,
              cardH,
              tabsH: visibleTarget('pixels')?.closest('nav')?.offsetHeight ?? 0,
            }),
          }
        : aimCamera({
            ...boxes,
            anchor: surface.matches('main') ? 'page' : 'top',
            view: { w: document.documentElement.clientWidth, h: window.innerHeight },
            cardH,
            zoom: !reduced,
          })
      surface.style.transformOrigin = '0 0'
      surface.style.transition = reduced ? 'none' : `transform ${phone ? PHONE_TRAVEL : DUR.morph}ms ${EASE_MOVE}`
      surface.style.transform = `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.scale})`
      setHole(cam.hole)
    }
    aim()
    const observer = new ResizeObserver(aim)
    if (target) observer.observe(target)
    observer.observe(document.documentElement)
    window.addEventListener('resize', aim)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', aim)
    }
  }, [step, holdSurface])

  useEffect(() => card.current?.focus({ preventScroll: true }), [step])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      // Ở bước chấm điểm, phím mũi tên thuộc về hàng chấm điểm.
      else if (touchable) return
      else if (e.key === 'ArrowRight' && !last) onStep(steps[index + 1])
      else if (e.key === 'ArrowLeft' && index > skip) onStep(steps[index - 1])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, last, onClose, onStep, skip, steps, touchable])

  const vw = document.documentElement.clientWidth
  const vh = window.innerHeight
  const phone = isPhone()
  const width = Math.min(CARD_W, vw - 32)
  const place = !hole
    ? { top: '50%', translate: '0 -50%' }
    : (phone ? !tab : vh - hole.y - hole.h >= hole.y)
      ? { top: hole.y + hole.h + GAP }
      : { bottom: vh - hole.y + GAP }
  const left = Math.max(16, Math.min((hole ? hole.x + hole.w / 2 : vw / 2) - width / 2, vw - width - 16))
  const where = !phone || !hole ? null : tab ? t('entry:tour.whereTab', { n: tab }) : t('entry:tour.whereToday')
  const travel = 'duration-(--dur-morph) ease-(--ease-move) motion-reduce:transition-none'

  return createPortal(
    <div
      className="pointer-events-none fixed inset-0 z-[70]"
      style={phone ? ({ '--dur-morph': `${PHONE_TRAVEL}ms` } as CSSProperties) : undefined}
    >
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-auto absolute inset-0 animate-fade bg-[rgb(20_17_13/0.55)] backdrop-grayscale transition-[clip-path]',
          travel,
        )}
        style={{ clipPath: maskExcept(hole) }}
      />
      {hole ? (
        <div
          aria-hidden="true"
          className={cn('absolute animate-fade border-[3px] border-peach transition-[left,top,width,height]', travel)}
          style={{ left: hole.x, top: hole.y, width: hole.w, height: hole.h, borderRadius: RADIUS }}
        />
      ) : null}
      {/* Khung ngoài giữ chỗ, khung trong chạy animate-rise (cũng dùng translate). */}
      <div className="absolute" style={{ ...place, left, width }}>
        <div
          key={step}
          ref={card}
          role="dialog"
          aria-labelledby={`${id}-title`}
          aria-describedby={where ? `${id}-where ${id}-text` : `${id}-text`}
          tabIndex={-1}
          className={cn(
            'pointer-events-auto flex animate-rise flex-col gap-2.5 rounded-[20px] border-[1.5px] border-stroke bg-card p-4 text-ink shadow-md outline-none',
            hole && (phone ? '[animation-delay:320ms]' : '[animation-delay:120ms]'),
          )}
        >
          {/* Mũi nhọn chỉ xuống đúng tab, không ra tới góc bo của thẻ. */}
          {tab && hole ? (
            <span
              aria-hidden="true"
              className="absolute -bottom-[9px] size-4 rotate-45 border-r-[1.5px] border-b-[1.5px] border-stroke bg-card"
              style={{ left: Math.max(20, Math.min(hole.x + hole.w / 2 - left - 8, width - 36)) }}
            />
          ) : null}
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-1 flex-col gap-3 pt-1.5">
              <Preview step={step} />
              <div className="flex flex-col gap-1">
                {where ? (
                  <p id={`${id}-where`} className="text-label font-normal text-ink-soft">
                    {where}
                  </p>
                ) : null}
                <h2 id={`${id}-title`} className="text-lg leading-[26px] font-semibold text-balance">
                  {t(`entry:tour.${step}.title`)}
                </h2>
              </div>
            </div>
            <Button variant="ghost" size="icon" className="-mt-1 -mr-1 shrink-0" aria-label={t('entry:tour.skip')} onClick={onClose}>
              <X aria-hidden="true" />
            </Button>
          </div>
          <p id={`${id}-text`} className="text-body leading-6 text-ink-soft">
            {t(`entry:tour.${step}.text`)}
          </p>
          <div className="mt-1 flex min-h-11 items-center gap-2">
            <span className="flex-1 text-sm text-ink-soft nums">
              {step === 'welcome' ? null : t('entry:tour.progress', { n: index + 1 - skip, total: steps.length - skip })}
            </span>
            {step === 'welcome' ? (
              <Button variant="ghost" className="h-11" onClick={onClose}>
                {t('entry:tour.decline')}
              </Button>
            ) : index > skip ? (
              <Button variant="ghost" className="h-11" onClick={() => onStep(steps[index - 1])}>
                {t('entry:tour.back')}
              </Button>
            ) : null}
            {waiting ? (
              <span className="text-sm font-semibold">{t('entry:tour.waiting')}</span>
            ) : (
              <Button className="h-11" onClick={() => (last ? onClose() : onStep(steps[index + 1]))}>
                {t(step === 'welcome' ? 'entry:tour.start' : last ? 'entry:tour.done' : 'entry:tour.next')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
