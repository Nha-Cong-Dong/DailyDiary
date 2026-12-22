import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router'
import { Landing } from '@/features/landing/Landing'
import { useMe } from '@/lib/profile'
import { forgetSignedInUser, isSignedOutState } from '@/lib/session'

/** Trang chủ "/": khách xem giới thiệu; đã đăng nhập thì vào thẳng /today, trừ khi bấm logo (LANDING_PATH). */
export function HomePage() {
  const client = useQueryClient()
  const location = useLocation()
  // Vừa đăng xuất / xóa tài khoản (lib/session.ts › SIGNED_OUT): trang chủ không nằm trong RequireAuth nên bỏ dữ liệu ở
  // đây an toàn; /me tải lại → 401 → hiện bản chưa đăng nhập. Chạy theo location.key: đăng xuất ngay tại "/" cũng chạy.
  const signedOut = isSignedOutState(location.state)
  useEffect(() => {
    if (signedOut) forgetSignedInUser(client)
  }, [client, signedOut, location.key])
  const { data } = useMe()
  // Vừa đăng xuất: hiện ngay bản chưa đăng nhập, không dựng bản có tài khoản từ hồ sơ cũ còn trong cache (tránh gọi
  // lịch, trang hôm nay, link chia sẻ chỉ để nhận 401).
  const me = signedOut ? undefined : data
  if (!me) return <Landing />
  if (new URLSearchParams(location.search).has('landing')) return <Landing signedIn />
  // Bỏ dở onboarding: chưa chọn múi giờ thì chưa viết được (ngày có thể rơi sai).
  if (!me.onboarded) return <Navigate to="/onboarding" replace />
  // Đã đăng nhập: vào thẳng trang viết. Trang chủ có lời chào (Landing account) từng ở đây nhưng lặp lại phần giới thiệu
  // và đẩy chấm điểm xuống dưới màn đầu, người dùng không biết nên đi đâu (UX audit 21/12/2026).
  return <Navigate to="/today" replace />
}
