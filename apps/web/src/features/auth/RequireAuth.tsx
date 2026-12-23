import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { ApiError } from '@/api/client'
import { OfflineState, PageLoading, ServerErrorState } from '@/components/layout/PageStates'
import { OfflineToday } from '@/features/entry/OfflineToday'
import { readOfflineProfile, rememberOfflineProfile, useUnreachable } from '@/lib/offline'
import { useOnline } from '@/lib/online'
import { useMe } from '@/lib/profile'
import { cn } from '@/lib/utils'
import type { LoginState } from './loginState'
import { useNeedsNetwork } from './useNeedsNetwork'

/**
 * Bọc các route cần đăng nhập. 401 → /login (nhớ trang đang mở để quay lại); chưa xong lần đầu → /onboarding.
 * Mở app khi mất mạng (chưa có /me): /today vẫn viết được nếu máy này từng đăng nhập, màn khác báo cần có mạng.
 */
export function RequireAuth({ allowNotOnboarded = false }: { allowNotOnboarded?: boolean }) {
  const me = useMe()
  const { data, error, isPending, refetch } = me
  const unreachable = useUnreachable(me)
  const location = useLocation()
  const online = useOnline()
  const needsNetwork = useNeedsNetwork()
  const signedOut = error instanceof ApiError && error.status === 401
  // Đổi múi giờ, bộ biểu tượng hay vừa xong lần đầu thì hồ sơ đổi mà không đọc lại /me.
  useEffect(() => {
    if (data?.onboarded && !signedOut) void rememberOfflineProfile(data)
  }, [data, signedOut])
  // /onboarding nằm ngoài khung app nên tự thêm lề.
  const bare = allowNotOnboarded && 'mx-auto max-w-[1120px] px-4 py-8 md:px-8 md:py-12'

  if (unreachable) {
    const profile = readOfflineProfile()
    if (profile && location.pathname === '/today') return <OfflineToday profile={profile} />
    if (!online) {
      return (
        <div className={cn(bare)}>
          <OfflineState canWrite={Boolean(profile)} />
        </div>
      )
    }
  }
  if (isPending) return <PageLoading className={cn(bare)} />
  if (signedOut) {
    // Còn hồ sơ cũ trong cache nghĩa là vừa đăng nhập xong rồi phiên hết hạn (không phải người lạ).
    const state: LoginState = {
      from: location.pathname,
      expired: data ? { name: data.display_name, email: data.email, avatarUrl: data.avatar_url } : undefined,
    }
    return <Navigate to="/login" replace state={state} />
  }
  // Lỗi khi tải lại (mất mạng, 429) mà đã có hồ sơ trong cache: đi tiếp xuống dưới để giữ nguyên màn đang dùng.
  if (!data) {
    return (
      <div className={cn(bare)}>
        <ServerErrorState status={error instanceof ApiError ? error.status : undefined} onRetry={() => refetch()} />
      </div>
    )
  }
  if (!data.onboarded && !allowNotOnboarded) return <Navigate to="/onboarding" replace />
  // Đã có hồ sơ nhưng màn này chưa từng tải. Chỉ che đi, không gỡ: có mạng là truy vấn chạy tiếp và màn tự hiện.
  const blocked = needsNetwork && !online && location.pathname !== '/today'
  return (
    <>
      {blocked ? <OfflineState canWrite /> : null}
      <div className={blocked ? 'hidden' : 'contents'}>
        <Outlet />
      </div>
    </>
  )
}
