import { useParams } from 'react-router'
import { MonthBook } from '@/features/recap/MonthBook'

export function MonthBookPage() {
  const { month = '' } = useParams()
  return <MonthBook key={month} month={month} />
}
