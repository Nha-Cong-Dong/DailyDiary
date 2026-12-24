import { useState, type ReactNode } from 'react'
import { ServerErrorState } from '@/components/layout/PageStates'
import { Card } from '@/components/ui/card'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { FriendCodeCard } from './components/FriendCodeCard'
import { JournalDetail } from './components/JournalDetail'
import { FriendsList, JournalInvitesPanel, JournalsList, RequestsPanel, SendRequestForm } from './components/SocialSections'
import { useFriends, useFriendRequests, useJournalInvites, useJournals } from './useSocial'
import type { Journal } from './social'

/**
 * Mục Social (Giai đoạn 1 · ADR 0007): mã bạn, kết bạn, yêu cầu, danh sách bạn,
 * lời mời mở sổ chung và các sổ chung. Nội dung chính nằm trong các component;
 * `SocialPage` chỉ ghép khung và điều hướng xem sổ chi tiết.
 */
export function SocialPage() {
  const t = useT()
  const friends = useFriends()
  const requests = useFriendRequests()
  const journalInvites = useJournalInvites()
  const journals = useJournals()
  const [openJournal, setOpenJournal] = useState<Journal | null>(null)

  if (friends.isPending || requests.isPending || journalInvites.isPending || journals.isPending) return <PageLoadingFallback label={t('social:states.loading')} />
  const error = friends.error ?? requests.error ?? journalInvites.error ?? journals.error
  if (error) {
    return <ServerErrorState onRetry={() => Promise.all([friends.refetch(), requests.refetch(), journalInvites.refetch(), journals.refetch()])} />
  }
  const friendData = friends.data!
  const requestData = requests.data!
  const journalData = journals.data!

  return (
    <div className="flex flex-col gap-8">
      {openJournal ? (
        <JournalDetail journal={journalData.journals.find((j) => j.id === openJournal.id) ?? openJournal} onBack={() => setOpenJournal(null)} />
      ) : (
        // Mỗi phần một khối riêng. Hàng trên = kết nối (mã, thêm bạn | lời mời), hàng dưới = bạn bè | sổ chung.
        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          <div className="flex flex-col gap-4 md:gap-6">
            <Block><FriendCodeCard /></Block>
            <Block className="flex-1"><SendRequestForm limits={friendData} /></Block>
          </div>
          <div className="flex flex-col gap-4 md:gap-6">
            <Block className="flex-1"><RequestsPanel data={requestData} /></Block>
            <Block className="flex-1"><JournalInvitesPanel data={journalInvites.data!} /></Block>
          </div>
          <Block><FriendsList data={friendData} onJournal={(id) => setOpenJournal(journalData.journals.find((j) => j.id === id) ?? null)} /></Block>
          <Block><JournalsList data={journalData} onOpen={setOpenJournal} /></Block>
        </div>
      )}
    </div>
  )
}

/** Thẻ của một phần; bóng như các mục trong Hồ sơ (điện thoại 2 px, máy tính 4 px). */
function Block({ className, children }: { className?: string; children: ReactNode }) {
  return <Card elevation="low" className={cn('p-5 sm:shadow-md', className)}>{children}</Card>
}

function PageLoadingFallback({ label }: { label: string }) {
  return (
    <Card className="p-6">
      <div role="status" aria-label={label} className="flex flex-col gap-3">
        <span className="skeleton block h-6 w-48" />
        <span className="skeleton block h-11 w-full" />
        <span className="skeleton block h-11 w-full" />
      </div>
    </Card>
  )
}
