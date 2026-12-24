import { describe, expect, it } from 'vitest'
import { aimCamera, aimPhone, GAP, tourStepsFor, type Anchor, type Box } from './tour'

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

  it('máy tính: phóng to, chừa chỗ cho thẻ', () => {
    const cam = aim(desktop, { x: 80, y: 66, w: 1120, h: 1400 }, { x: 320, y: 300, w: 640, h: 110 })
    expect(cam.scale).toBeGreaterThan(1.2)
    expect(cam.hole.y + cam.hole.h + GAP + cardH).toBeLessThanOrEqual(desktop.h)
  })

  it('thanh trên giữ mép trên', () => {
    expect(aim(desktop, { x: 0, y: 0, w: 1280, h: 65 }, { x: 1160, y: 12, w: 40, h: 40 }, 'top').ty).toBeCloseTo(0)
  })

  it('giảm chuyển động: không phóng', () => {
    expect(aim(desktop, { x: 80, y: 66, w: 1120, h: 1400 }, { x: 320, y: 300, w: 640, h: 110 }, 'page', false).scale).toBe(1)
  })
})

describe('điện thoại: không phóng, trang chỉ trôi khi cần', () => {
  const at = (y: number, h: number, viewH = 740) => aimPhone({ target: { x: 16, y, w: 328, h }, viewH, cardH, tabsH: 75 })
  const cardBottom = (hole: Box) => hole.y + hole.h + GAP + cardH

  it('chỗ đã nằm gọn thì trang đứng yên', () => {
    const { ty, hole } = at(200, 90)
    expect(ty).toBe(0)
    expect(hole).toEqual({ x: 8, y: 192, w: 344, h: 106 })
  })

  it('chỗ ở ngoài màn: trôi lên vừa đủ, thẻ vẫn đứng trên thanh tab', () => {
    const { ty, hole } = at(900, 90)
    expect(ty).toBeLessThan(0)
    expect(cardBottom(hole)).toBe(740 - 75 - 16)
  })

  it('chỗ bị thanh trên che: trôi xuống', () => {
    expect(at(20, 60).hole.y).toBe(84)
  })

  it('chỗ cao hơn khoảng trống: chỉ sáng phần trên, thẻ không đè lên thanh tab', () => {
    const { hole } = at(300, 600, 640)
    expect(hole.y).toBe(84)
    expect(cardBottom(hole)).toBe(640 - 75 - 16)
  })
})

it('xem lại khi hôm nay chưa ghi: không có thẻ chào, ô viết, biểu tượng', () => {
  expect(tourStepsFor(true, false)).toEqual(['score', 'week', 'timeline', 'pixels', 'social', 'profile'])
  expect(tourStepsFor(false, false)[0]).toBe('welcome')
})
