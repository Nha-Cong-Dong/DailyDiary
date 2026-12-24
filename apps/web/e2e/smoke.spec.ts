import { expect, test } from '@playwright/test'
import { devLogin } from './session.js'

test('landing tải được', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Chạm để ghi chú, mở để nhìn lại.' })).toBeVisible()
})

test('trang /dev/ui kết nối được API', async ({ page }) => {
  await page.goto('/dev/ui')
  await expect(page.getByRole('heading', { name: 'Hệ thiết kế' })).toBeVisible()
  await expect(page.getByText('API: ok')).toBeVisible()
})

// Trang công khai và trang trong app (đăng nhập thử trước).
const PUBLIC = ['/', '/login', '/privacy', '/dev/ui']
const APP = ['/today', '/onboarding', '/day/2026-10-18', '/pixels', '/search', '/profile']

for (const path of [...PUBLIC, ...APP]) {
  test(`không có thanh cuộn ngang ở ${path} (kể cả màn hình 360 px)`, async ({ page }, info) => {
    if (APP.includes(path)) await devLogin(page, `overflow-${info.project.name}@example.com`)
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    expect(overflow).toBe(false)
  })
}

test('landing không kéo ngang được khi bật giảm chuyển động', async ({ page }) => {
  // Không còn animation (transform) che lỗi: phần tử absolute trong dải Ngày/Tháng/Năm có thể tràn ra trang.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('#nhin-lai')).toBeAttached()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
  expect(overflow).toBe(false)
})

test('landing: nút "Phần sau" nằm trọn trong màn hình', async ({ page }) => {
  await page.goto('/')
  const next = page.locator('#nhin-lai').getByRole('button', { name: 'Phần sau' })
  await next.scrollIntoViewIfNeeded()
  await expect(next).toBeInViewport({ ratio: 1 })
})

test('trang tải /tai mở được khi chưa đăng nhập, mã QR hiện, không tràn ngang', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Tải Jotly' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Tải Jotly' })).toBeVisible()
  const qr = page.getByRole('img', { name: 'Mã QR mở trang tải Jotly' })
  await expect.poll(() => qr.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})
