const STORAGE_KEY = 'jotly:guide-dismissed'

/** Các bước, trùng `data-tour` trên màn Hôm nay và trên thanh điều hướng (AppNav). */
export const TOUR_STEPS = ['score', 'week', 'write', 'timeline', 'pixels', 'social'] as const
export type TourStep = (typeof TOUR_STEPS)[number]

/** Mở lại hướng dẫn từ Hồ sơ: `<Link to="/today" state={REPLAY_TOUR}>`. */
export const REPLAY_TOUR = { tour: true } as const

export function isReplayTour(state: unknown): boolean {
  return typeof state === 'object' && state !== null && (state as { tour?: unknown }).tour === true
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
