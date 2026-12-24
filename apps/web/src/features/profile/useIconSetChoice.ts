import { useCallback, useEffect, useRef, useState } from 'react'
import { useProfile, useUpdateProfile } from '@/lib/profile'

/**
 * Ngừng bấm chừng này mới gửi. Một giây để thử lần lượt từng bộ, nhịp nào cũng không quá 10 lần trong 10 giây
 * (hạn mức `profile` trong shared/limits.json).
 */
const SAVE_DELAY_MS = 1000

/**
 * Chọn bộ icon trong Hồ sơ: `value` đổi ngay khi bấm, máy chủ chỉ nhận lựa chọn cuối. Lưu lỗi thì `value` quay về
 * bộ đang lưu, `error` khác null và `retry` gửi lại đúng bộ vừa chọn.
 */
export function useIconSetChoice() {
  const saved = useProfile().iconSetId
  const { mutate, error, variables } = useUpdateProfile()
  const [picked, setPicked] = useState<string | null>(null)
  const waiting = useRef<{ id: string; timer: number } | null>(null)

  const send = useCallback(
    (id: string) => {
      waiting.current = null
      // Chỉ bỏ lựa chọn tạm nếu trong lúc lưu người dùng chưa bấm bộ khác.
      mutate({ icon_set_id: id }, { onSettled: () => setPicked((now) => (now === id && !waiting.current ? null : now)) })
    },
    [mutate],
  )

  // Rời trang khi chưa kịp gửi: gửi luôn.
  useEffect(
    () => () => {
      if (!waiting.current) return
      window.clearTimeout(waiting.current.timer)
      send(waiting.current.id)
    },
    [send],
  )

  function pick(id: string) {
    if (waiting.current) window.clearTimeout(waiting.current.timer)
    setPicked(id)
    // Bấm lại bộ đang lưu vẫn gửi: có thể bộ khác đang trên đường tới máy chủ.
    waiting.current = { id, timer: window.setTimeout(() => send(id), SAVE_DELAY_MS) }
  }

  function retry() {
    const id = variables?.icon_set_id
    if (!id) return
    setPicked(id)
    send(id)
  }

  return { value: picked ?? saved, pick, error: picked === null ? error : null, retry }
}
