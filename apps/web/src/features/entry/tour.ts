const STORAGE_KEY = 'jotly:guide-dismissed'

/** Các bước. Trừ `welcome` (thẻ chào giữa màn), tên trùng `data-tour` trên màn Hôm nay và thanh điều hướng (AppNav). */
export const TOUR_STEPS = ['welcome', 'score', 'week', 'write', 'extras', 'timeline', 'pixels', 'social', 'profile'] as const
export type TourStep = (typeof TOUR_STEPS)[number]

/** Mở lại hướng dẫn từ Hồ sơ: `<Link to="/today" state={REPLAY_TOUR}>`. */
export const REPLAY_TOUR = { tour: true } as const

export function isReplayTour(state: unknown): boolean {
  return typeof state === 'object' && state !== null && (state as { tour?: unknown }).tour === true
}

/** Xem lại thì bỏ thẻ chào; ô viết và biểu tượng chỉ có sau khi chấm điểm. */
export function tourStepsFor(replay: boolean, scored: boolean): readonly TourStep[] {
  if (!replay) return TOUR_STEPS
  return TOUR_STEPS.filter((s) => s !== 'welcome' && (scored || (s !== 'write' && s !== 'extras')))
}

export function tourSeen(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return true // trình duyệt chặn bộ nhớ: không làm phiền mỗi lần mở
  }
}

export function markTourSeen() {
  try {
    localStorage.setItem(STORAGE_KEY, '1')
  } catch {
    // bỏ qua: chỉ hiện lại lần sau
  }
}

export type Box = { x: number; y: number; w: number; h: number }
/** Vùng được phóng: nội dung trang, thanh trên (neo mép trên) hoặc thanh tab dưới (neo mép dưới). */
export type Anchor = 'page' | 'top' | 'bottom'

export const PAD = 8
export const GAP = 14
const MAX_ZOOM = 1.7
/** Chỗ rộng như hàng chấm điểm không phóng quá bề ngang này trên màn lớn. */
const MAX_WIDTH = 800
/** Dưới thanh trên. */
const SAFE_TOP = 84
const EDGE = 16

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(v, Math.max(min, max)))

/**
 * Máy quay: phóng và dời `surface` (transform-origin 0 0) để `target` nằm trọn trên màn và còn chỗ cho thẻ hướng dẫn.
 * Nhận khung lúc chưa phóng; `hole` là khung của target sau khi phóng, đã cộng lề.
 */
export function aimCamera(input: {
  surface: Box
  target: Box
  anchor: Anchor
  view: { w: number; h: number }
  cardH: number
  zoom: boolean
}): { scale: number; tx: number; ty: number; hole: Box } {
  const { surface, target, anchor, view, cardH, zoom } = input
  const room = view.h - SAFE_TOP - EDGE - cardH - GAP
  const fit = Math.min(MAX_ZOOM, (Math.min(view.w, MAX_WIDTH) - 2 * PAD) / target.w, (room - 2 * PAD) / target.h)
  const scale = zoom ? Math.max(1, fit) : 1
  const w = target.w * scale
  const h = target.h * scale
  // Thanh điều hướng phóng quanh mục đang chỉ; phần trong trang thì ra giữa màn.
  const middle = anchor === 'page' && scale > 1 ? view.w / 2 : target.x + target.w / 2
  const x = clamp(middle - w / 2, PAD, view.w - w - PAD)
  const y =
    anchor === 'top'
      ? surface.y + (target.y - surface.y) * scale
      : anchor === 'bottom'
        ? surface.y + surface.h - (surface.y + surface.h - target.y) * scale
        : SAFE_TOP + PAD + Math.max(0, (room - 2 * PAD - h) / 2)
  return {
    scale,
    tx: x - surface.x - (target.x - surface.x) * scale,
    ty: y - surface.y - (target.y - surface.y) * scale,
    hole: { x: x - PAD, y: y - PAD, w: w + 2 * PAD, h: h + 2 * PAD },
  }
}
