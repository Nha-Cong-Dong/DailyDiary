import type { Page } from '@playwright/test'

export const API = 'http://localhost:8000'
export const WEB_ORIGIN = 'http://localhost:5173'

/** Đăng nhập thử qua API (chỉ có khi DEV_LOGIN=true). Cookie không phân biệt cổng nên dùng được cho :5173. */
export async function devLogin(page: Page, email: string, { onboarded = true, tour = false } = {}) {
  const r = await page.request.post(`${API}/auth/dev-login`, { headers: { Origin: WEB_ORIGIN }, data: { email } })
  if (!r.ok()) throw new Error(`dev-login lỗi ${r.status()}`)
  // Hướng dẫn lần đầu che màn Hôm nay: coi như đã xem (e2e/tour.spec.ts tự bật lại).
  if (!tour) await page.addInitScript(() => localStorage.setItem('jotly:guide-dismissed', '1'))
  if (onboarded) {
    const csrf = (await page.context().cookies(API)).find((c) => c.name === 'dd_csrf')?.value ?? ''
    const p = await page.request.patch(`${API}/me`, {
      headers: { Origin: WEB_ORIGIN, 'X-CSRF-Token': csrf },
      data: { onboarded: true },
    })
    if (!p.ok()) throw new Error(`PATCH /me lỗi ${p.status()}`)
  }
}
