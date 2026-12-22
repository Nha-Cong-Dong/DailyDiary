import { useParams } from 'react-router'
import { ReminderOff } from '@/features/profile/ReminderOff'

/** /r/:token — trang công khai tắt nhắc viết, ngoài khung app. */
export function ReminderOffPage() {
  const { token = '' } = useParams()
  return <ReminderOff token={token} />
}
