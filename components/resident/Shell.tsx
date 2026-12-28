'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useMemo, useState } from 'react'
import { BarChart3, Bell, Clock3, House, LogOut, Sparkles, X } from 'lucide-react'
import { monthLabel, shiftMonth, ym } from '@/lib/money'
import { useResident } from './ResidentContext'
import SignIn from './SignIn'

const TABS = [
  { href: '/resident', label: 'Home', icon: House },
  { href: '/resident/spending', label: 'Spending', icon: BarChart3 },
  { href: '/resident/dues', label: 'Dues', icon: Clock3 },
  { href: '/ganesh', label: 'Events', icon: Sparkles },
]

export function BottomNav() {
  const path = usePathname()
  return (
    <nav className="bottom-nav" aria-label="Main">
      {TABS.map(({ href, label, icon: Icon }) => {
        const active = href === '/resident' ? path === '/resident' : path.startsWith(href)
        return (
          <Link key={href} href={href} aria-current={active ? 'page' : undefined}>
            <Icon size={20} strokeWidth={active ? 2.3 : 2} aria-hidden="true" />{label}
          </Link>
        )
      })}
    </nav>
  )
}

export function FlatChip() {
  const { summary, signOut } = useResident()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="chip-btn" onClick={() => setOpen(true)} aria-label={`Signed in as flat ${summary?.flat_no || ''}. Switch flat`}>
        <span className="live" aria-hidden="true" />Flat {summary?.flat_no || '—'}
      </button>
      {open && (
        <div className="sheet-backdrop" onClick={() => setOpen(false)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="switch-title" onClick={e => e.stopPropagation()}>
            <div className="spread"><h2 id="switch-title">Viewing as flat {summary?.flat_no}</h2>
              <button type="button" className="icon-btn" aria-label="Close" onClick={() => setOpen(false)}><X size={18} /></button></div>
            <p className="muted" style={{ marginTop: 10 }}>Everyone sees the same society figures. Your flat decides the “Your flat” card on the Dues tab.</p>
            <button type="button" className="btn block" style={{ marginTop: 18 }} onClick={() => { setOpen(false); signOut() }}>
              <LogOut size={18} aria-hidden="true" /> Switch flat
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export function MonthStrip() {
  const { month, setMonth, summary } = useResident()
  const months = useMemo(() => {
    const now = ym()
    const start = (summary?.start_date || '').slice(0, 7)
    const list: string[] = []
    for (let i = 11; i >= 0; i--) {
      const m = shiftMonth(now, -i)
      if (start && m < start) continue
      list.push(m)
    }
    if (!list.includes(month)) list.unshift(month)
    return list
  }, [summary?.start_date, month])
  const now = ym()
  return (
    <nav className="month-strip" aria-label="Statement month"
      ref={el => { if (el) { const cur = el.querySelector('[aria-current="true"]') as HTMLElement | null; cur?.scrollIntoView({ inline: 'center', block: 'nearest' }) } }}>
      {months.map(m => (
        <button key={m} type="button" className="month-pill" aria-current={m === month ? 'true' : undefined} onClick={() => setMonth(m)}>
          {m === month ? `${monthLabel(m)} ’${m.slice(2, 4)}` : monthLabel(m)}
        </button>
      ))}
      <button type="button" className="month-pill future" disabled aria-label={`${monthLabel(shiftMonth(now, 1), 'long')} not started yet`}>{monthLabel(shiftMonth(now, 1))}</button>
    </nav>
  )
}

function NoticeSheet() {
  const { notice, dismissNotice } = useResident()
  if (!notice) return null
  return (
    <div className="sheet-backdrop" onClick={dismissNotice}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="notice-title" onClick={e => e.stopPropagation()}>
        <div className="row"><span className="badge-box accent"><Bell size={18} aria-hidden="true" /></span>
          <h2 id="notice-title" style={{ flex: 1 }}>{notice.title}</h2></div>
        <p className="muted" style={{ whiteSpace: 'pre-wrap', marginTop: 14, fontSize: 15 }}>{notice.message}</p>
        <button type="button" className="btn block" style={{ marginTop: 20 }} onClick={dismissNotice}>Got it</button>
      </div>
    </div>
  )
}

function Skeleton() {
  return (
    <div className="screen" aria-busy="true" aria-label="Loading statement">
      <div className="stack">
        <div className="skeleton" style={{ height: 44 }} />
        <div className="skeleton" style={{ height: 40, width: '80%' }} />
        <div className="skeleton" style={{ height: 290, borderRadius: 26 }} />
        <div className="tile-grid"><div className="skeleton" style={{ height: 130 }} /><div className="skeleton" style={{ height: 130 }} /></div>
        <div className="skeleton" style={{ height: 150 }} />
      </div>
    </div>
  )
}

export default function ResidentShell({ children }: { children: React.ReactNode }) {
  const { status, reload } = useResident()
  if (status === 'signed-out') return <SignIn />
  return (
    <div className="app">
      <div className="app-glow" aria-hidden="true" />
      {status === 'loading' && <Skeleton />}
      {status === 'error' && (
        <div className="screen"><div className="empty" style={{ marginTop: 40 }}><b>Couldn’t load the statement</b>Check your connection and try again.
          <div style={{ marginTop: 16 }}><button type="button" className="btn" onClick={reload}>Try again</button></div></div></div>
      )}
      {status === 'ready' && children}
      {status !== 'loading' && <BottomNav />}
      <NoticeSheet />
    </div>
  )
}
