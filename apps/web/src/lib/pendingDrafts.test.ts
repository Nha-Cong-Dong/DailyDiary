import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { QueryClient } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeEntry, makeMe, mockApi } from '@/test/withMe'
import { addDays, todayIn } from './date'
import { readOfflineProfile, rememberOfflineProfile } from './offline'
import { sendPendingDrafts, strandedDrafts } from './pendingDrafts'
import { ME_KEY, meQuery } from './profile'
import { draftUserKey, loadDraft, resetStorageForTests, saveDraft, type DraftFields } from './storage'

const me = makeMe()
const TZ = me.timezone
const today = todayIn(TZ)
const yesterday = addDays(today, -1)
const fields: DraftFields = { score: 4, sub_icon: null, flag_color: null, title: ' Mưa ', content: 'Ở nhà.', keywords: [] }
const puts = (calls: ReturnType<typeof mockApi>) => calls.filter((c) => c.method === 'PUT').map((c) => c.path)

let key: string
beforeEach(async () => {
  globalThis.indexedDB = new IDBFactory()
  resetStorageForTests()
  key = await draftUserKey(me.email)
})

describe('hồ sơ ngoại tuyến theo /me', () => {
  const read = () => new QueryClient().fetchQuery({ ...meQuery, retry: false }).catch(() => null)

  it('phiên hết hạn ở bất kỳ màn nào cũng xóa', async () => {
    await rememberOfflineProfile(me)
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 401 }))
    await read()
    expect(readOfflineProfile()).toBeNull()
  })

  it('người khác đăng nhập: thay bằng mã của họ, chưa xong lần đầu thì xóa', async () => {
    await rememberOfflineProfile(me)
    mockApi(makeMe({ email: 'binh@example.com' }))
    await read()
    expect(readOfflineProfile()?.userKey).toBe(await draftUserKey('binh@example.com'))
    mockApi(makeMe({ email: 'chi@example.com', onboarded: false }))
    await read()
    expect(readOfflineProfile()).toBeNull()
  })
})

describe('sendPendingDrafts', () => {
  it('gửi bài viết khi mất mạng (hôm nay và hôm qua) rồi xóa nháp', async () => {
    const calls = mockApi(me)
    await saveDraft(key, today, fields, null, 'now')
    await saveDraft(key, yesterday, fields, null, 'later')
    await sendPendingDrafts(me.email, TZ)
    expect(puts(calls).sort()).toEqual([`/entries/${yesterday}`, `/entries/${today}`])
    expect(calls.find((c) => c.method === 'PUT')?.body).toMatchObject({ score: 4, title: 'Mưa' })
    expect(await loadDraft(key, today)).toBeNull()
    expect(await loadDraft(key, yesterday)).toBeNull()
  })

  it('không tự gửi nháp Sửa trang cũ, và để nháp hôm nay của bộ tự lưu cho màn Hôm nay', async () => {
    const calls = mockApi(me)
    await saveDraft(key, yesterday, fields, null)
    await saveDraft(key, today, fields, null, 'later')
    await sendPendingDrafts(me.email, TZ)
    expect(puts(calls)).toEqual([])
    expect(await strandedDrafts(me.email, TZ)).toEqual([])
  })

  it('ngày đó đã có bản khác: không ghi đè, giữ nháp để người dùng chọn', async () => {
    const entries = { [yesterday]: makeEntry(yesterday, { title: 'Bản buổi sáng' }) }
    mockApi(me, entries)
    await saveDraft(key, yesterday, fields, null, 'now')
    await sendPendingDrafts(me.email, TZ)
    expect(entries[yesterday].title).toBe('Bản buổi sáng')
    expect((await strandedDrafts(me.email, TZ)).map((d) => d.date)).toEqual([yesterday])
  })

  it('chỉ chạy ở lần đầu có hồ sơ, không chạy mỗi lần /me tải lại', async () => {
    const calls = mockApi(me)
    const client = new QueryClient()
    await saveDraft(key, today, fields, null, 'now')
    await client.fetchQuery(meQuery)
    expect(puts(calls)).toHaveLength(1)
    await saveDraft(key, today, fields, null, 'now')
    await client.invalidateQueries({ queryKey: ME_KEY })
    await client.fetchQuery({ ...meQuery, staleTime: 0 })
    expect(puts(calls)).toHaveLength(1)
  })
})
