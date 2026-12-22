import { describe, expect, it } from 'vitest'
import { aimCamera, GAP, tourStepsFor, type Anchor, type Box } from './tour'

const cardH = 190

function aim(view: { w: number; h: number }, surface: Box, target: Box, anchor: Anchor = 'page', zoom = true) {
  const cam = aimCamera({ surface, target, anchor, view, cardH, zoom })
  // Lỗ sáng phải trùng chỗ target thật sự đứng sau khi áp transform.
  expect(cam.hole.x + 8).toBeCloseTo(surface.x + cam.tx + (target.x - surface.x) * cam.scale)
  expect(cam.hole.y + 8).toBeCloseTo(surface.y + cam.ty + (target.y - surface.y) * cam.scale)
  expect(cam.hole.x).toBeGreaterThanOrEqual(0)
  expect(cam.hole.x + cam.hole.w).toBeLessThanOrEqual(view.w)
  return cam
}

describe('máy quay của hướng dẫn', () => {
  const desktop = { w: 1280, h: 720 }
  const phone = { w: 360, h: 740 }

  it('máy tính: phóng to, chừa chỗ cho thẻ', () => {
    const cam = aim(desktop, { x: 80, y: 66, w: 1120, h: 1400 }, { x: 320, y: 300, w: 640, h: 110 })
    expect(cam.scale).toBeGreaterThan(1.2)
    expect(cam.hole.y + cam.hole.h + GAP + cardH).toBeLessThanOrEqual(desktop.h)
  })

  it('điện thoại: hàng rộng gần hết màn thì không phóng tràn, ô nhỏ thì phóng', () => {
    const page = { x: 0, y: 60, w: 360, h: 1200 }
    expect(aim(phone, page, { x: 16, y: 900, w: 328, h: 90 }).scale).toBeCloseTo(1.05, 1)
    expect(aim(phone, page, { x: 300, y: 400, w: 42, h: 60 }).scale).toBe(1.7)
  })

  it('thanh trên giữ mép trên, thanh tab giữ mép dưới', () => {
    expect(aim(desktop, { x: 0, y: 0, w: 1280, h: 65 }, { x: 1160, y: 12, w: 40, h: 40 }, 'top').ty).toBeCloseTo(0)
    const tabs = { x: 0, y: 670, w: 360, h: 70 }
    const cam = aim(phone, tabs, { x: 290, y: 677, w: 62, h: 50 }, 'bottom')
    expect(tabs.y + cam.ty + tabs.h * cam.scale).toBeCloseTo(phone.h)
  })

  it('giảm chuyển động: không phóng', () => {
    expect(aim(desktop, { x: 80, y: 66, w: 1120, h: 1400 }, { x: 320, y: 300, w: 640, h: 110 }, 'page', false).scale).toBe(1)
  })
})

it('xem lại khi hôm nay chưa ghi: không có thẻ chào, ô viết, biểu tượng', () => {
  expect(tourStepsFor(true, false)).toEqual(['score', 'week', 'timeline', 'pixels', 'social', 'profile'])
  expect(tourStepsFor(false, false)[0]).toBe('welcome')
})
