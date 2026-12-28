'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronLeft, Eye } from 'lucide-react'

const TITLES: [string, string][] = [
  ['/admin/expenses/new', 'Expense'],
  ['/admin/expenses', 'Expenses'],
  ['/admin/collections', 'Collections & statements'],
  ['/admin/dues', 'Charges & flat payments'],
  ['/admin/fixed-deposits', 'Fixed deposits'],
  ['/admin/flats', 'Flats'],
  ['/admin/resident-notice', 'Resident notice'],
  ['/admin/report-views', 'Report views'],
  ['/admin/ganesh', 'Ganesh Chaturthi'],
  ['/admin/setup', 'Starting setup'],
  ['/admin/import', 'Import Excel'],
  ['/admin/income', 'Other income (old)'],
  ['/admin/monthly-income', 'Monthly income (old)'],
]

export default function AdminTopBar() {
  const path = usePathname()
  if (path === '/admin') return null
  const title = TITLES.find(([p]) => path.startsWith(p))?.[1] || 'Treasurer'
  const back = path.startsWith('/admin/expenses/new') ? '/admin/expenses' : '/admin'
  return (
    <header className="admin-top">
      <div className="admin-top-inner">
        <Link href={back} className="icon-btn" aria-label="Back"><ChevronLeft size={20} aria-hidden="true" /></Link>
        <div className="crumb"><small>Treasurer</small>{title}</div>
        <Link href="/resident" className="icon-btn" aria-label="Preview resident view"><Eye size={18} aria-hidden="true" /></Link>
      </div>
    </header>
  )
}
