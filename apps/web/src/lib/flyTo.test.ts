import { afterEach, describe, expect, it, vi } from 'vitest'
import { flyTo } from './flyTo'

function box(top: number): Element {
  const el = document.createElement('div')
  el.getBoundingClientRect = () => new DOMRect(0, top, 40, 40)
  return el
}

afterEach(() => {
  Reflect.deleteProperty(HTMLElement.prototype, 'animate')
})

describe('flyTo', () => {
  it('bay khi đích trong màn, bỏ qua khi đích ngoài màn', async () => {
    const animate = vi.fn(() => ({ finished: Promise.resolve() }))
    Object.assign(HTMLElement.prototype, { animate })
    await flyTo(box(100), box(window.innerHeight + 10))
    expect(animate).not.toHaveBeenCalled()
    await flyTo(box(100), box(200))
    expect(animate).toHaveBeenCalledOnce()
  })
})
