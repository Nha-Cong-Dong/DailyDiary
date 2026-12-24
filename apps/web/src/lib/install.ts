import { useSyncExternalStore } from 'react'

/**
 * Cài Jotly lên điện thoại (ADR 0009). 'prompt': trình duyệt cho mở hộp cài. 'ios' / 'android': trình duyệt không cho,
 * phải chỉ cách thêm bằng tay. null: đang mở bằng app đã cài, vừa cài xong, hoặc là máy tính.
 */
export type InstallWay = 'prompt' | 'ios' | 'android' | null

/** Chưa có trong lib.dom vì chỉ trình duyệt nhân Chromium hỗ trợ. */
type InstallPromptEvent = Event & { prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }> }

const DISMISSED_KEY = 'jotly:install-dismissed'
const ACCOUNT_KEY = 'jotly:app-account-confirmed'
let promptEvent: InstallPromptEvent | null = null
let installed = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

function platform(): 'ios' | 'android' | null {
  const ua = navigator.userAgent
  if (/android/i.test(ua)) return 'android'
  // iPad mới tự nhận là máy Mac; chỉ khác ở màn cảm ứng.
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return 'ios'
  return null
}

const standalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

function installWay(): InstallWay {
  if (installed || standalone()) return null
  const p = platform()
  return p === 'android' && promptEvent ? 'prompt' : p
}

/** Gọi trước khi dựng React: trình duyệt có thể báo rất sớm và chỉ báo một lần. */
export function listenForInstall() {
  window.addEventListener('beforeinstallprompt', (event) => {
    if (platform() !== 'android') return // máy tính: để nút cài sẵn có của trình duyệt
    event.preventDefault()
    promptEvent = event as InstallPromptEvent
    installed = false
    emit()
  })
  window.addEventListener('appinstalled', () => {
    promptEvent = null
    installed = true
    // Cài lại thì hỏi tài khoản lại từ đầu: trình duyệt và app dùng chung bộ nhớ này.
    try {
      localStorage.removeItem(ACCOUNT_KEY)
    } catch {
      // Trình duyệt chặn bộ nhớ: accountUnconfirmed cũng không hỏi.
    }
    emit()
  })
}

/** Mở hộp cài của trình duyệt. Mỗi sự kiện chỉ dùng được một lần. */
export async function promptInstall(): Promise<void> {
  const event = promptEvent
  if (!event) return
  promptEvent = null
  const { outcome } = await event.prompt()
  if (outcome === 'accepted') installed = true
  else dismissInvite()
  emit()
}

/** Tắt lời mời ở màn Hôm nay trên máy này; Hồ sơ vẫn luôn có lối cài. */
export function dismissInvite() {
  try {
    localStorage.setItem(DISMISSED_KEY, '1')
  } catch {
    // Trình duyệt chặn bộ nhớ: inviteDismissed cũng trả true nên không làm phiền.
  }
  emit()
}

function inviteDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISSED_KEY) === '1'
  } catch {
    return true
  }
}

/** Người dùng đã chọn tài khoản trong app đã cài: bấm "Tiếp tục", hoặc tới trang đăng nhập. Mở bằng trình duyệt thì bỏ qua. */
export function confirmAppAccount() {
  if (!standalone()) return
  try {
    localStorage.setItem(ACCOUNT_KEY, '1')
  } catch {
    // Trình duyệt chặn bộ nhớ: accountUnconfirmed cũng không hỏi.
  }
  emit()
}

function accountUnconfirmed(): boolean {
  if (!standalone()) return false
  try {
    return localStorage.getItem(ACCOUNT_KEY) !== '1'
  } catch {
    return false
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  return () => {
    listeners.delete(onChange)
  }
}

export const useInstallWay = () => useSyncExternalStore<InstallWay>(subscribe, installWay, () => null)
export const useInviteDismissed = () => useSyncExternalStore(subscribe, inviteDismissed, () => true)
export const useAppAccountUnconfirmed = () => useSyncExternalStore(subscribe, accountUnconfirmed, () => false)
