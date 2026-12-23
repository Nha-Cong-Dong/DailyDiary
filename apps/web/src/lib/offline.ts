import type { UseQueryResult } from '@tanstack/react-query'
import { useState } from 'react'
import { ApiError } from '@/api/client'
import type { Me } from './profile'
import { useOnline } from './online'
import { draftUserKey } from './storage'

/**
 * Phần nhỏ nhất của hồ sơ để mở app khi mất mạng vẫn viết được trang hôm nay: mã người dùng đã băm (khóa kho nháp),
 * múi giờ (biết hôm nay là ngày nào) và bộ biểu tượng. Không có tên, email hay nội dung. Xóa khi đăng xuất, xóa tài khoản
 * và khi phiên hết hạn.
 */
export type OfflineProfile = { userKey: string; timeZone: string; iconSetId: string }

const KEY = 'jotly:offline'

export async function rememberOfflineProfile(me: Me): Promise<void> {
  const profile: OfflineProfile = { userKey: await draftUserKey(me.email), timeZone: me.timezone, iconSetId: me.icon_set_id }
  try {
    localStorage.setItem(KEY, JSON.stringify(profile))
  } catch {
    // Trình duyệt chặn localStorage: chỉ mất phần viết khi mất mạng.
  }
}

export function forgetOfflineProfile() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Như trên: bị chặn thì cũng chưa từng lưu được.
  }
}

export function readOfflineProfile(): OfflineProfile | null {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<OfflineProfile> | null
    return p?.userKey && p.timeZone && p.iconSetId ? { userKey: p.userKey, timeZone: p.timeZone, iconSetId: p.iconSetId } : null
  } catch {
    return null
  }
}

/**
 * Chưa có dữ liệu vì không nối được máy chủ: trình duyệt báo mất mạng, truy vấn tạm dừng, hoặc fetch lỗi mà không có phản
 * hồi. Giữ nguyên trong lúc hỏi lại, tới khi máy chủ trả lời, để form đang viết không bị gỡ ra giữa chừng. Truy vấn vẫn
 * chạy ngầm, nên trình duyệt báo mất mạng nhầm thì màn thật tự hiện.
 */
export function useUnreachable({ data, error, fetchStatus }: Pick<UseQueryResult, 'data' | 'error' | 'fetchStatus'>): boolean {
  const online = useOnline()
  const [unreachable, setUnreachable] = useState(false)
  const answered = data !== undefined || error instanceof ApiError
  const now = !answered && (unreachable || !online || fetchStatus === 'paused' || error !== null)
  if (now !== unreachable) setUnreachable(now)
  return now
}
