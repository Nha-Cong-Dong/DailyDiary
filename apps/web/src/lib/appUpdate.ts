import { useSyncExternalStore } from 'react'

/**
 * Đăng ký service worker (src/sw.js) và báo khi có bản mới. Bản mới nằm chờ tới khi người dùng bấm "Tải lại":
 * không tự tải lại vì có thể đang viết dở.
 */
let waiting: ServiceWorker | null = null
const listeners = new Set<() => void>()

function setWaiting(worker: ServiceWorker | null) {
  waiting = worker
  listeners.forEach((l) => l())
}

/** Theo dõi một đăng ký; chỉ báo khi đã có bản đang chạy (lần cài đầu không phải "bản mới"). */
export function watchForUpdate(registration: ServiceWorkerRegistration) {
  if (registration.waiting && registration.active) setWaiting(registration.waiting)
  registration.addEventListener('updatefound', () => {
    const next = registration.installing
    next?.addEventListener('statechange', () => {
      if (next.state === 'installed' && registration.active) setWaiting(next)
    })
  })
}

export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const register = async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
      watchForUpdate(registration)
      // App đã cài có khi mở suốt nhiều ngày, không tải lại trang: hỏi bản mới mỗi lần quay lại.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration.update().catch(() => {})
      })
    } catch {
      // Trình duyệt chặn (chế độ riêng tư): app vẫn chạy như web thường.
    }
  }
  // Chờ trang tải xong để việc lưu khung app không tranh mạng với màn đầu.
  if (document.readyState === 'complete') void register()
  else window.addEventListener('load', () => void register(), { once: true })
}

/** Chuyển sang bản mới rồi tải lại trang. */
export function applyUpdate(reload: () => void = () => window.location.reload()) {
  const worker = waiting
  if (!worker) return
  // Tab khác đã bấm trước: bản mới đang chạy rồi, chỉ cần tải lại.
  if (worker.state !== 'installed') return reload()
  worker.addEventListener('statechange', () => {
    if (worker.state === 'activated') reload()
  })
  worker.postMessage('skip-waiting')
}

/** "Để sau": ẩn tới lần mở app kế tiếp. */
export const dismissUpdate = () => setWaiting(null)

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  return () => {
    listeners.delete(onChange)
  }
}

export function useUpdateReady(): boolean {
  return useSyncExternalStore(subscribe, () => waiting !== null, () => false)
}
