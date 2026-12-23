import { notifyManager, useQueryClient, type QueryKey } from '@tanstack/react-query'
import { useCallback, useSyncExternalStore } from 'react'

/** Truy vấn mang nội dung chính của một màn; dữ liệu phụ (sub icon hay dùng, dung lượng…) thiếu thì màn vẫn dùng được. */
function isMain([a, b]: QueryKey): boolean {
  if (a === 'entries') return b === 'month' || b === 'trash' || /^\d{4}-/.test(String(b))
  if (a === 'letters' || a === 'shares') return b === undefined
  return a === 'calendar' || a === 'pixels' || a === 'social' || a === 'search'
}

/** Màn đang mở cần dữ liệu chưa từng tải, mà đang mất mạng nên TanStack Query tạm dừng. */
export function useNeedsNetwork(): boolean {
  const cache = useQueryClient().getQueryCache()
  return useSyncExternalStore(
    useCallback((onChange) => cache.subscribe(notifyManager.batchCalls(onChange)), [cache]),
    () => cache.getAll().some((q) => q.state.status === 'pending' && q.state.fetchStatus === 'paused' && q.isActive() && isMain(q.queryKey)),
    () => false,
  )
}
