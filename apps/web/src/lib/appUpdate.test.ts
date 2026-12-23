import { describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { applyUpdate, dismissUpdate, useUpdateReady, watchForUpdate } from './appUpdate'

class FakeWorker extends EventTarget {
  state = 'installing'
  postMessage = vi.fn()
  to(state: string) {
    this.state = state
    this.dispatchEvent(new Event('statechange'))
  }
}

function fakeRegistration(active: boolean) {
  const reg = Object.assign(new EventTarget(), { active: active ? {} : null, waiting: null, installing: null as FakeWorker | null })
  watchForUpdate(reg as unknown as ServiceWorkerRegistration)
  return reg
}

function install(reg: ReturnType<typeof fakeRegistration>) {
  const worker = new FakeWorker()
  reg.installing = worker
  act(() => {
    reg.dispatchEvent(new Event('updatefound'))
    worker.to('installed')
  })
  return worker
}

describe('appUpdate', () => {
  it('lần cài đầu không báo bản mới', () => {
    const { result } = renderHook(useUpdateReady)
    install(fakeRegistration(false))
    expect(result.current).toBe(false)
  })

  it('có bản mới: báo, chỉ tải lại sau khi người dùng bấm và bản mới đã chạy', () => {
    const { result } = renderHook(useUpdateReady)
    const worker = install(fakeRegistration(true))
    expect(result.current).toBe(true)
    expect(worker.postMessage).not.toHaveBeenCalled()
    const reload = vi.fn()
    applyUpdate(reload)
    expect(worker.postMessage).toHaveBeenCalledWith('skip-waiting')
    expect(reload).not.toHaveBeenCalled()
    worker.to('activated')
    expect(reload).toHaveBeenCalledOnce()
    // Tab khác đã chuyển bản: bấm là tải lại ngay, không chờ sự kiện sẽ không tới.
    applyUpdate(reload)
    expect(reload).toHaveBeenCalledTimes(2)
    act(() => dismissUpdate())
    expect(result.current).toBe(false)
  })
})
