import { expect, test, type Page } from '@playwright/test'
import { devLogin } from './session.js'

/** Chờ máy quay dừng, rồi kiểm chỗ được chỉ nằm trọn trên màn, không bị thẻ hay thanh trên che. */
async function expectFocused(page: Page, step: string) {
  await expect
    .poll(() =>
      page.evaluate((name) => {
        const target = Array.from(document.querySelectorAll(`[data-tour="${name}"]`)).find((el) => el.getBoundingClientRect().width > 0)
        const card = document.querySelector('[role="dialog"]')
        if (!target || !card) return 'thiếu'
        const moving = document.getAnimations().some((a) => a.playState === 'running')
        const a = target.getBoundingClientRect()
        const b = card.getBoundingClientRect()
        const inside = (r: DOMRect) => r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1
        const apart = a.bottom <= b.top || b.bottom <= a.top
        const bar = document.querySelector('header')!
        const clear = bar.contains(target) || a.top >= bar.getBoundingClientRect().bottom
        // Điện thoại: không phóng, thanh tab luôn thấy đủ năm mục; đang chỉ trong trang thì thẻ không che thanh tab.
        const tabs = Array.from(document.querySelectorAll('nav')).find((el) => getComputedStyle(el).position === 'fixed' && el.offsetWidth > 0)
        let whole = true
        if (tabs) {
          const bar = tabs.getBoundingClientRect()
          const items = Array.from(tabs.querySelectorAll('li'))
          const n = items.findIndex((li) => li.contains(target)) + 1
          whole =
            Math.round(bar.width) === innerWidth &&
            Math.round(a.width) === (target as HTMLElement).offsetWidth &&
            items.length === 5 &&
            items.every((li) => inside(li.getBoundingClientRect())) &&
            b.bottom <= bar.top &&
            card.textContent!.includes(n ? `Thanh dưới cùng, mục thứ ${n}` : 'Trên trang Hôm nay')
        }
        return moving ? 'đang chạy' : { inside: inside(a), card: inside(b), apart, clear, whole }
      }, step),
    )
    .toEqual({ inside: true, card: true, apart: true, clear: true, whole: true })
}

test('người mới: phóng vào từng chỗ, chấm điểm thật trong lúc xem, xem lại được từ Hồ sơ', async ({ page }, info) => {
  await devLogin(page, `tour-${info.project.name}-${Date.now()}@example.com`, { tour: true })
  await page.goto('/today')
  const step = (name: string | RegExp) => page.getByRole('dialog', { name })
  await expect(step('Đi một vòng Jotly nhé?')).toBeInViewport({ ratio: 1 })
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click()
  await expect(step('Chạm một mức cho hôm nay')).toBeVisible()
  await expectFocused(page, 'score')
  await page.locator('[data-tour="score"] button').nth(3).click()
  await expect(step('Đây là ô của hôm nay')).toBeVisible()
  await expectFocused(page, 'week')
  for (const [target, name] of [
    ['write', /^Muốn kể thêm/],
    ['extras', /^Thêm biểu tượng/],
    ['timeline', /^Theo tháng/],
    ['pixels', /^Cả năm/],
    ['social', /^Bạn bè/],
    ['profile', /^Quên gì/],
  ] as const) {
    await page.getByRole('button', { name: 'Tiếp', exact: true }).click()
    await expect(step(name)).toBeVisible()
    await expectFocused(page, target)
  }
  await page.getByRole('button', { name: 'Xong', exact: true }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  // Trả màn về như cũ: không còn transform nào trên các vùng đã phóng.
  await expect
    .poll(() => page.evaluate(() => Array.from(document.querySelectorAll('main, header, nav'), (el) => el.getAttribute('style') ?? '').join('')))
    .toBe('')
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
