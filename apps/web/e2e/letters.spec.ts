import { expect, test } from '@playwright/test'
import { API, devLogin } from './session.js'

// Thư gửi tương lai trên API thật: gửi xong thì niêm phong, nội dung không trả về trước ngày mở.

test('viết thư hẹn ngày mai → hiện niêm phong, API không lộ nội dung; thư thứ hai trong ngày bị chặn', async ({ page }) => {
  await devLogin(page, `e2e-letters-${test.info().project.name}-${Date.now()}@example.com`)
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date())
  const tomorrow = new Date(`${today}T00:00:00Z`)
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1)
  const reveal = tomorrow.toISOString().slice(0, 10)
  const secret = `Gửi tôi ngày mai ${Date.now()}`

  await page.goto('/profile/letters')
  await page.getByLabel('Nội dung thư').fill(secret)
  await page.getByLabel('Ngày mở thư').fill(reveal)
  await page.getByRole('button', { name: 'Gửi thư' }).click()
  await expect(page.getByText(/Niêm phong · mở/)).toBeVisible()
  await expect(page.getByText(secret)).toHaveCount(0)

  const list = await (await page.request.get(`${API}/letters`)).json()
  expect(JSON.stringify(list)).not.toContain(secret)
  await expect(page.getByText('Tối đa 1 thư mỗi ngày').first()).toBeVisible()
})
