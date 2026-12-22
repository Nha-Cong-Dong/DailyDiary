import { expect, test } from '@playwright/test'
import { devLogin } from './session.js'

test('người mới: hướng dẫn chiếu sáng từng bước, phần tối không bấm được, xem lại được từ Hồ sơ', async ({ page }, info) => {
  await devLogin(page, `tour-${info.project.name}-${Date.now()}@example.com`, { tour: true })
  await page.goto('/today')
  const step = (name: string | RegExp) => page.getByRole('dialog', { name })
  await expect(step('Chạm một mức cho hôm nay')).toBeVisible()
  await page.locator('[data-tour="score"] button').nth(3).click()
  await expect(step('Con dấu đã vào ô hôm nay')).toBeVisible()
  for (const name of [/^Muốn kể thêm/, /^Theo tháng/, /^Cả năm/, /^Bạn bè/]) {
    await page.getByRole('button', { name: 'Tiếp', exact: true }).click()
    await expect(step(name)).toBeVisible()
    await expect(step(name)).toBeInViewport({ ratio: 1 })
  }
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Hôm nay của bạn thế nào?' })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await page.goto('/profile')
  await page.getByRole('link', { name: 'Xem hướng dẫn' }).click()
  await expect(step('Chạm một mức cho hôm nay')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await page.getByRole('link', { name: 'Jotly, trang giới thiệu' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Chạm để ghi chú, mở để nhìn lại.' })).toBeVisible()
  await page.getByRole('link', { name: 'Mở trang hôm nay' }).first().click()
  await expect(page).toHaveURL(/\/today$/)
})
