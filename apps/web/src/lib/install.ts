import { useSyncExternalStore } from 'react'

/**
 * Cài Jotly lên điện thoại và máy tính (ADR 0009). 'prompt': trình duyệt cho mở hộp cài. 'ios' / 'android' / 'desktop':
 * trình duyệt không cho (hoặc chưa cho), phải chỉ cách làm bằng tay. null: đang mở bằng app đã cài, hoặc vừa cài xong.
 */
export type InstallWay = 'prompt' | 'ios' | 'android' | 'desktop' | null

/** Trang tải để gửi cho người khác; mã QR `public/qr-tai.svg` cũng trỏ tới đây, đổi thì tạo lại mã. */
export const INSTALL_URL = 'https://jotly.io.vn/tai'

/** Link Jotly trên Microsoft Store. Chưa lên Store thì để null: nút ghi "Sắp có" và không bấm được. */
export const MICROSOFT_STORE_URL: string | null = null

/** Chưa có trong lib.dom vì chỉ trình duyệt nhân Chromium hỗ trợ. */
type InstallPromptEvent = Event & { prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }> }

const DISMISSED_KEY = 'jotly:install-dismissed'
const ACCOUNT_KEY = 'jotly:app-account-confirmed'
let promptEvent: InstallPromptEvent | null = null
let installed = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

function platform(): 'ios' | 'android' | 'desktop' {
  const ua = navigator.userAgent
  if (/android/i.test(ua)) return 'android'
  // iPad mới tự nhận là máy Mac; chỉ khác ở màn cảm ứng.
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return 'ios'
  return 'desktop'
}

const standalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

export const isDesktop = () => platform() === 'desktop'
export const isWindows = () => /windows/i.test(navigator.userAgent)

/** Mở link từ Zalo, Facebook…: trình duyệt nằm trong các app đó không cài được web app và hay bị Google chặn đăng nhập. */
export function openedInApp(): boolean {
  const ua = navigator.userAgent
  if (/FBAN|FBAV|FB_IAB|Instagram|Zalo|TikTok|musical_ly|Line\//i.test(ua)) return true
  // WebView của Android ghi "; wv"; WebView của iPhone thiếu "Safari/" mà mọi trình duyệt thật đều có.
  return /; wv\)/.test(ua) || (/iphone|ipad|ipod/i.test(ua) && !/safari\//i.test(ua))
}

function installWay(): InstallWay {
  if (installed || standalone()) return null
  const p = platform()
  return p !== 'ios' && promptEvent ? 'prompt' : p
}

/** Gọi trước khi dựng React: trình duyệt có thể báo rất sớm và chỉ báo một lần. */
export function listenForInstall() {
  window.addEventListener('beforeinstallprompt', (event) => {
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
  // Máy tính: cài xong, trình duyệt có thể chuyển luôn tab này thành cửa sổ app mà không tải lại.
  window.matchMedia?.('(display-mode: standalone)').addEventListener?.('change', emit)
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
export const useStandalone = () => useSyncExternalStore(subscribe, standalone, () => false)
export const useInviteDismissed = () => useSyncExternalStore(subscribe, inviteDismissed, () => true)
export const useAppAccountUnconfirmed = () => useSyncExternalStore(subscribe, accountUnconfirmed, () => false)
