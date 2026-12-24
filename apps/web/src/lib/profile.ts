import { queryOptions, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { api, ApiError, csrfToken, toApiError } from '@/api/client'
import type { components } from '@/api/schema'
import { defaultIconSetId, presetFlag } from './catalog'
import { prepareAvatar } from './image'
import { tierLimits } from './limits'
import { forgetOfflineProfile, rememberOfflineProfile } from './offline'
import { sendPendingDrafts } from './pendingDrafts'
import { browserTimeZone } from './date'
import { intlLocale, t } from './i18n'

/**
 * Hồ sơ người dùng đang đăng nhập (GET /me, key ['me']). Dùng chung cho mọi màn trong app,
 * nên đặt ở lib/ thay vì một feature.
 */
export type Me = components['schemas']['MeOut']
export type MeUpdate = components['schemas']['MeUpdate']

export type Profile = {
  displayName: string
  email: string
  avatarUrl: string | null
  /** Bộ icon vẽ cho mọi ngày (users.icon_set_id). */
  iconSetId: string
  timeZone: string
  onboarded: boolean
  /** Màu cờ người dùng tự thêm từ bảng pha màu (#RRGGBB), theo thứ tự thêm. */
  customFlagColors: string[]
  /** Giờ địa phương nhận email nhắc viết; null = tắt. */
  reminderHour: number | null
}

export const ME_KEY = ['me'] as const

/** Giá trị tạm khi chưa có /me (đang tải, trang dev không cần đăng nhập, test). */
const FALLBACK: Profile = {
  get displayName() {
    return t('lib:profile.fallbackName')
  },
  email: '',
  avatarUrl: null,
  iconSetId: defaultIconSetId,
  timeZone: browserTimeZone(),
  onboarded: false,
  customFlagColors: [],
  reminderHour: null,
}

export function toProfile(me: Me): Profile {
  return {
    displayName: me.display_name,
    email: me.email,
    avatarUrl: me.avatar_url,
    iconSetId: me.icon_set_id,
    timeZone: me.timezone,
    onboarded: me.onboarded,
    customFlagColors: me.custom_flag_colors,
    reminderHour: me.reminder_hour ?? null,
  }
}

async function fetchMe(): Promise<Me> {
  const { data, error, response } = await api.GET('/me')
  if (error || !data) throw toApiError(response, error)
  return data
}

/** Chỉ thử lại lỗi tạm thời (mất mạng, 429, 5xx); 401/403 trả ngay để chuyển về /login. */
export function shouldRetryMe(failureCount: number, error: unknown): boolean {
  if (failureCount >= 3) return false
  // Đang mất mạng thì không chờ thử lại: có mạng là OfflineBanner tải lại ngay.
  if (!(error instanceof ApiError)) return navigator.onLine
  return error.status === 429 || error.status >= 500
}

export const meRetryDelay = (attempt: number) => Math.min(2000 * 2 ** attempt, 15_000)

export const meQuery = queryOptions({
  queryKey: ME_KEY,
  queryFn: async ({ client }) => {
    const me = await fetchMe().catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 401) forgetOfflineProfile()
      throw error
    })
    // Ở đây chứ không ở RequireAuth: trang chủ, trang đăng nhập cũng đọc /me, và người khác có thể vừa đăng nhập trên máy này.
    if (me.onboarded) await rememberOfflineProfile(me)
    else forgetOfflineProfile()
    // Lần đầu có hồ sơ (vừa mở app): gửi bài viết lúc mất mạng trước khi màn nào tải trang của mình.
    if (!client.getQueryData(ME_KEY)) await sendPendingDrafts(me.email, me.timezone)
    return me
  },
  staleTime: 5 * 60_000,
  // Không nối được dù trình duyệt báo có mạng (wifi chưa đăng nhập, máy chủ tắt): không có sự kiện 'online' để chờ nên tự hỏi lại.
  refetchInterval: ({ state }) => (state.data === undefined && state.error && !(state.error instanceof ApiError) ? 30_000 : false),
})

// Cách thử lại của /me đặt ở QueryClient của app (lib/query.ts) để test dùng client riêng, không thử lại.
export function useMe() {
  return useQuery(meQuery)
}

/**
 * Gọi /me ngay lúc mở app, song song với tải chunk của route (Bước 14, LCP), thay vì chờ màn đầu tiên vẽ xong.
 * Chỉ gọi khi có cookie `dd_csrf` (dấu hiệu đã đăng nhập): khách lần đầu không tốn thêm request 401.
 */
export function prefetchMe(client: QueryClient) {
  if (csrfToken()) void client.prefetchQuery(meQuery)
}

/** Hồ sơ hiện tại; trong vùng đã đăng nhập (RequireAuth) luôn có dữ liệu thật. */
export function useProfile(): Profile {
  const { data } = useMe()
  return data ? toProfile(data) : FALLBACK
}

/**
 * PATCH /me; thành công thì ghi thẳng kết quả vào cache ['me'] (không tải lại). Các lần lưu chạy nối tiếp (`scope`)
 * để câu trả lời cũ về muộn không ghi đè lựa chọn mới.
 */
export function useUpdateProfile() {
  const client = useQueryClient()
  return useMutation({
    scope: { id: 'me' },
    mutationFn: async (body: MeUpdate) => {
      // openapi-fetch coi trường chỉ nhận null (avatar_url: gỡ ảnh) là never; kiểu MeUpdate sinh từ OpenAPI đã đúng.
      const { data, error, response } = await api.PATCH('/me', { body: body as never })
      if (error || !data) throw toApiError(response, error)
      return data
    },
    onSuccess: (me) => client.setQueryData(ME_KEY, me),
  })
}

/**
 * Đổi ảnh đại diện (F-04, Bước 7): cắt vuông + nén trên trình duyệt → presigned PUT lên kho
 * → PATCH /me {avatar_upload} để backend kiểm tra rồi dùng ảnh (ảnh cũ bị xóa khỏi kho).
 */
export function useUploadAvatar() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (file: File) => {
      const { blob, type } = await prepareAvatar(file)
      const up = await api.POST('/me/avatar/upload-url', { body: { content_type: type } })
      if (up.error || !up.data) throw toApiError(up.response, up.error)
      // Không kèm cookie, chỉ đúng header đã ký.
      const put = await fetch(up.data.upload_url, { method: 'PUT', headers: up.data.headers, body: blob })
      if (!put.ok) throw new Error(t('lib:profile.storageError', { status: put.status }))
      const body = { avatar_upload: { upload_id: up.data.upload_id, content_type: type } }
      const { data, error, response } = await api.PATCH('/me', { body: body as never })
      if (error || !data) throw toApiError(response, error)
      return data
    },
    onSuccess: (me) => client.setQueryData(ME_KEY, me),
  })
}

/**
 * Màu cờ tùy chỉnh (chốt Q6): thêm khi chọn cờ, gỡ trong Hồ sơ. PATCH /me thay cả danh sách.
 * Màu có sẵn hoặc đã có thì không thêm lại; đủ số màu tối đa (limits.json) thì `canAdd` = false.
 */
export function useCustomFlagColors() {
  const { data } = useMe()
  const save = useUpdateProfile()
  const colors = data?.custom_flag_colors ?? []
  const max = tierLimits(data?.account_tier).profile.custom_flag_colors_max
  const has = (hex: string) => colors.some((c) => c.toLowerCase() === hex.toLowerCase())
  return {
    colors,
    max,
    canAdd: Boolean(data) && colors.length < max,
    pending: save.isPending,
    error: save.error,
    retry: () => save.variables && save.mutate(save.variables),
    add(hex: string) {
      if (!data || presetFlag(hex) || has(hex) || colors.length >= max) return
      save.mutate({ custom_flag_colors: [...colors, hex.toUpperCase()] })
    },
    remove(hex: string) {
      if (!has(hex)) return
      save.mutate({ custom_flag_colors: colors.filter((c) => c.toLowerCase() !== hex.toLowerCase()) })
    },
  }
}

/** "Minh An" → "MA"; một chữ → chữ cái đầu. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return '?'
  const picked = words.length === 1 ? [words[0]] : [words[0], words[words.length - 1]]
  return picked.map((w) => w[0]!.toLocaleUpperCase(intlLocale())).join('')
}
