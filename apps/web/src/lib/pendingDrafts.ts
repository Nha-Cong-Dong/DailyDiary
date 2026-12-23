import { api } from '@/api/client'
import type { components } from '@/api/schema'
import { noteReconnectSynced } from './autosave'
import { todayIn } from './date'
import { deleteDraft, draftUserKey, listDrafts, type Draft, type DraftFields } from './storage'

/**
 * Thân PUT /entries/{day} từ bản nháp. `updatedAt` = bản đang sửa (null khi tạo mới).
 * Ảnh không đi qua PUT: thêm/xóa/sắp xếp bằng API ảnh riêng (features/entry/uploadPhoto.ts).
 */
export function toWrite(draft: DraftFields, updatedAt: string | null): components['schemas']['EntryWrite'] {
  const text = (s: string) => s.normalize('NFC').trim() || null
  return {
    score: draft.score,
    sub_icon: draft.sub_icon,
    flag_color: draft.flag_color,
    title: text(draft.title),
    content: text(draft.content),
    keywords: draft.keywords,
    ...(updatedAt ? { updated_at: updatedAt } : {}),
  }
}

/** Nháp đáng ra đã tự lưu nhưng thuộc ngày đã qua, nên không màn nào tự gửi nữa. */
export async function strandedDrafts(email: string, timeZone: string): Promise<Draft[]> {
  const today = todayIn(timeZone)
  return (await listDrafts(await draftUserKey(email))).filter((d) => d.send && d.date < today)
}

/**
 * Gửi các nháp còn kẹt lúc mở app: viết khi mất mạng rồi đóng app, hôm sau mới mở lại. Gọi trước khi /me có kết quả
 * (lib/profile.ts), tức trước khi màn nào kịp tải trang của các ngày đó, nên không giẫm lên bộ tự lưu.
 * Nháp hôm nay do bộ tự lưu viết ('later') thì để màn Hôm nay tự xử lý: có thể đang mở ở tab khác.
 * Gửi không được (đã có bản khác trên máy chủ, mất mạng lại) thì giữ nháp; màn Hôm nay hiện lời nhắc.
 */
export async function sendPendingDrafts(email: string, timeZone: string): Promise<void> {
  const today = todayIn(timeZone)
  const userKey = await draftUserKey(email)
  for (const draft of await listDrafts(userKey)) {
    if (!(draft.send === 'now' ? draft.date <= today : draft.send === 'later' && draft.date < today)) continue
    try {
      const { data } = await api.PUT('/entries/{day}', {
        params: { path: { day: draft.date } },
        body: toWrite(draft.fields, draft.baseUpdatedAt),
        signal: AbortSignal.timeout(10_000), // app đang chờ hồ sơ để mở
      })
      if (!data) continue
      await deleteDraft(userKey, draft.date)
      noteReconnectSynced()
    } catch {
      return // mất mạng lại: để lần mở sau
    }
  }
}
