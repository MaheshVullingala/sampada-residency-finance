'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'

/** Header for the public Events (Ganesh) pages. */
export default function TopBar() {
  const path = usePathname()
  const inner = path !== '/ganesh'
  return (
    <header className="admin-top" style={{ background: 'rgba(11,15,20,.86)' }}>
      <div className="admin-top-inner" style={{ width: 'min(720px,100%)' }}>
        <Link href={inner ? '/ganesh' : '/resident'} className="icon-btn" aria-label={inner ? 'Back to events' : 'Back to statement'}><ChevronLeft size={20} aria-hidden="true" /></Link>
        <div className="crumb"><small>Sampada Residency</small>Ganesh Chaturthi 2026</div>
      </div>
    </header>
  )
}
