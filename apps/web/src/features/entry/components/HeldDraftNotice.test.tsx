import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, expect, it } from 'vitest'
import { addDays, todayIn } from '@/lib/date'
import { draftUserKey, loadDraft, resetStorageForTests, saveDraft } from '@/lib/storage'
import { makeEntry, makeMe, mockApi, renderWithMe } from '@/test/withMe'
import { BackfillEntry } from '../BackfillEntry'
import { EditEntry } from '../EditEntry'
import { HeldDraftNotice } from './HeldDraftNotice'

const me = makeMe()
const day = addDays(todayIn(me.timezone), -1)
const routes = [
  { path: '/', Component: HeldDraftNotice },
  { path: `/day/${day}/edit`, element: <EditEntry date={day} /> },
  { path: `/day/${day}/backfill`, element: <BackfillEntry date={day} /> },
]

let key: string
beforeEach(async () => {
  globalThis.indexedDB = new IDBFactory()
  resetStorageForTests()
  key = await draftUserKey(me.email)
  await saveDraft(key, day, { score: 2, sub_icon: null, flag_color: null, title: '', content: 'Viết lúc mất mạng', keywords: [] }, null, 'later')
})

it('ngày đó đã có bản khác: mở màn Sửa và hỏi giữ bản nào', async () => {
  mockApi(me, { [day]: makeEntry(day, { title: 'Bản buổi sáng' }) })
  renderWithMe(routes, '/', me)
  fireEvent.click(await screen.findByRole('link', { name: 'Xem lại' }))
  expect(await screen.findByRole('alertdialog', { name: 'Trang này vừa được sửa ở nơi khác' })).toHaveTextContent('Viết lúc mất mạng')
})

it('ngày đó chưa có trang: mở màn Ghi bù, nháp được nạp và tự lưu', async () => {
  const calls = mockApi(me)
  renderWithMe(routes, '/', me)
  fireEvent.click(await screen.findByRole('link', { name: 'Xem lại' }))
  await waitFor(() => expect(calls.find((c) => c.method === 'PUT')?.body).toMatchObject({ score: 2, content: 'Viết lúc mất mạng' }), { timeout: 8000 })
  await waitFor(async () => expect(await loadDraft(key, day)).toBeNull())
}, 12_000)
