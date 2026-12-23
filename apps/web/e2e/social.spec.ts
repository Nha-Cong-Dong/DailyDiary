import { expect, test, type Page } from '@playwright/test'
import { API, devLogin, WEB_ORIGIN } from './session.js'

// Bạn bè + sổ chung trên API thật, hai người dùng ở hai context trình duyệt riêng.

async function headers(page: Page) {
  const csrf = (await page.context().cookies(API)).find((c) => c.name === 'dd_csrf')?.value ?? ''
  return { Origin: WEB_ORIGIN, 'X-CSRF-Token': csrf }
}

function todayInVietnam(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date())
}

test('kết bạn bằng mã → mời mở sổ → mục của bạn hiện ở cột người kia; nhật ký riêng không lộ', async ({ browser }) => {
  const tag = `${test.info().project.name}-${Date.now()}`
  const a = await (await browser.newContext()).newPage()
  const b = await (await browser.newContext()).newPage()
  await devLogin(a, `e2e-social-a-${tag}@example.com`)
  await devLogin(b, `e2e-social-b-${tag}@example.com`)
  const today = todayInVietnam()

  // B có một trang nhật ký riêng: không được lọt vào sổ chung.
  const privateTitle = `Riêng tư ${tag}`
  expect((await b.request.put(`${API}/entries/${today}`, { headers: await headers(b), data: { score: 2, title: privateTitle } })).ok()).toBe(true)

  // A gửi lời mời bằng mã bạn của B qua giao diện.
  const code = (await (await b.request.get(`${API}/me/friend-code`)).json()).friend_code as string
  await a.goto('/social')
  await a.getByRole('textbox', { name: 'Thêm bạn' }).fill(code)
  await a.getByRole('button', { name: 'Gửi lời mời' }).click()
  await expect(a.getByText('Đã gửi lời mời')).toBeVisible()

  // B chấp nhận kết bạn, rồi A mời mở sổ chung, B chấp nhận mở sổ.
  await b.goto('/social')
  await b.getByRole('button', { name: 'Chấp nhận', exact: true }).click()
  await expect(b.getByRole('button', { name: 'Chấp nhận', exact: true })).toHaveCount(0)
  await a.reload()
  await a.getByRole('button', { name: 'Mở sổ chung' }).first().click()
  await expect(a.getByText('Đang chờ chấp nhận mở sổ').first()).toBeVisible()
  await b.reload()
  await b.getByRole('button', { name: 'Chấp nhận mở sổ' }).click()
  // Chờ máy chủ tạo sổ xong rồi A mới đọc danh sách sổ.
  await expect(b.getByRole('button', { name: /Sổ thứ 1/ })).toBeVisible()

  // A viết mục hôm nay trong sổ (qua API), B mở sổ và thấy mục đó ở cột của A.
  const journalId = (await (await a.request.get(`${API}/journals`)).json()).journals[0].id as string
  const sharedTitle = `Cùng viết ${tag}`
  const put = await a.request.put(`${API}/journals/${journalId}/entries/${today}`, {
    headers: await headers(a),
    data: { score: 5, title: sharedTitle },
  })
  expect(put.ok()).toBe(true)

  await b.reload()
  await b.getByRole('button', { name: /Sổ thứ 1/ }).click()
  await expect(b.getByText(sharedTitle)).toBeVisible()
  await expect(b.getByText(privateTitle)).toHaveCount(0)

  // A không đọc được nhật ký riêng của B qua sổ chung.
  const feed = await (await a.request.get(`${API}/journals/${journalId}/entries`)).json()
  expect(JSON.stringify(feed)).not.toContain(privateTitle)
})
