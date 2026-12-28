'use client'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { AlertCircle, Check, ChevronLeft } from 'lucide-react'
import { money, monthLabel } from '@/lib/money'
import { useResident, type PendingItem } from '@/components/resident/ResidentContext'

type Tab = 'Monthly Maintenance' | 'Emergency Fund' | 'Other'
const tabOf = (t: string): Tab => (t === 'Monthly Maintenance' || t === 'Emergency Fund' ? t : 'Other')
const TAB_LABEL: Record<Tab, string> = { 'Monthly Maintenance': 'Maintenance', 'Emergency Fund': 'Emergency fund', Other: 'Others' }

export default function Dues() {
  const { summary, month } = useResident()
  const items = summary?.pending_items || []
  const months = summary?.maintenance_months || []
  const flatNo = summary?.flat_no || ''

  const totals = useMemo(() => {
    const t: Record<Tab, number> = { 'Monthly Maintenance': 0, 'Emergency Fund': 0, Other: 0 }
    for (const i of items) t[tabOf(i.charge_type)] += i.amount
    return t
  }, [items])
  const tabs = (Object.keys(totals) as Tab[]).filter(t => totals[t] > 0)
  const [tab, setTab] = useState<Tab>('Monthly Maintenance')
  const activeTab = tabs.includes(tab) ? tab : tabs[0]

  const rows = useMemo(() => {
    const map = new Map<string, PendingItem[]>()
    for (const i of items) {
      if (tabOf(i.charge_type) !== activeTab) continue
      if (!map.has(i.flat_no)) map.set(i.flat_no, [])
      map.get(i.flat_no)!.push(i)
    }
    return [...map.entries()].map(([flat, list]) => ({ flat, list, total: list.reduce((s, x) => s + x.amount, 0) }))
      .sort((a, b) => b.total - a.total || a.flat.localeCompare(b.flat))
  }, [items, activeTab])

  const mine = items.filter(i => i.flat_no === flatNo)
  const mineTotal = mine.reduce((s, x) => s + x.amount, 0)
  const flatsOwing = new Set(items.map(i => i.flat_no)).size
  const grand = items.reduce((s, x) => s + x.amount, 0)
  const perFlat = summary?.collection?.amount_per_flat || 3000

  return (
    <div className="screen">
      <header className="page-head">
        <Link href="/resident" className="icon-btn" aria-label="Back to home"><ChevronLeft size={20} aria-hidden="true" /></Link>
        <h1>Dues</h1>
      </header>

      <div className="stack" style={{ marginTop: 8 }}>
        {mine.length === 0 ? (
          <section className="ok-banner rise">
            <span className="tick"><Check size={26} strokeWidth={2.8} aria-hidden="true" /></span>
            <div><div className="eyebrow">Your flat · {flatNo}</div>
              <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: '-.4px', marginTop: 4 }}>All paid up to {monthLabel(month, 'long')}</div>
              <div style={{ fontSize: 13, color: 'var(--good-ink)', marginTop: 4 }}>Thank you for paying on time.</div></div>
          </section>
        ) : (
          <section className="ok-banner owe rise">
            <span className="tick"><AlertCircle size={26} strokeWidth={2.4} color="#0B0F14" aria-hidden="true" /></span>
            <div><div className="eyebrow">Your flat · {flatNo}</div>
              <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: '-.4px', marginTop: 4 }} className="mono">{money(mineTotal)} due</div>
              <div style={{ fontSize: 13, color: '#F4B9A6', marginTop: 4 }}>{mine.map(i => `${monthLabel(i.month)} ${i.charge_type === 'Monthly Maintenance' ? '' : `(${TAB_LABEL[tabOf(i.charge_type)]})`}`.trim()).join(', ')}</div></div>
          </section>
        )}

        {items.length === 0 ? (
          <p className="success-empty">No pending dues anywhere in the society 🎉</p>
        ) : (
          <>
            <section className="panel rise d1">
              <div className="eyebrow">Society-wide pending</div>
              <div className="mid-num" style={{ color: 'var(--coral)' }}>{money(grand)}</div>
              <div className="sub" style={{ marginTop: 4 }}>{flatsOwing} flat{flatsOwing === 1 ? '' : 's'} · {items.length} unpaid charge{items.length === 1 ? '' : 's'}</div>
              {tabs.length > 1 && (
                <div className="seg" role="group" aria-label="Charge type" style={{ marginTop: 16 }}>
                  {tabs.map(t => <button key={t} type="button" aria-pressed={activeTab === t} onClick={() => setTab(t)}>{TAB_LABEL[t]}<small>{money(totals[t])}</small></button>)}
                </div>
              )}
            </section>

            <section className="panel rise d2" style={{ padding: '10px 18px 8px' }} aria-label={`${TAB_LABEL[activeTab]} dues by flat`}>
              {activeTab === 'Monthly Maintenance' && months.length > 0 && (
                <div className="dues-head" aria-hidden="true"><span style={{ width: 44 }}>FLAT</span>
                  <span className="dots">{months.map(m => <span key={m}>{monthLabel(m).slice(0, 1)}</span>)}</span><span>DUE</span></div>
              )}
              {rows.map(r => {
                const unpaid = new Set(r.list.map(x => x.month))
                return (
                  <div className="dues-row" key={r.flat}>
                    <span className="dues-flat">{r.flat}</span>
                    {activeTab === 'Monthly Maintenance' && months.length > 0 ? (
                      <span className="dots" role="img" aria-label={`Unpaid: ${r.list.map(x => monthLabel(x.month, 'long')).join(', ')}`}>
                        {months.map(m => <span key={m} className={`dot${unpaid.has(m) ? ' unpaid' : ''}`} />)}
                      </span>
                    ) : (
                      <span className="dots sub" style={{ fontSize: 12 }}>{r.list.map(x => monthLabel(x.month)).join(', ')}</span>
                    )}
                    <span className={`dues-amt${r.total >= perFlat * 3 ? ' hot' : ''}`}>{money(r.total)}</span>
                  </div>
                )
              })}
              {activeTab === 'Monthly Maintenance' && months.length > 0 && (
                <div className="row" style={{ gap: 16, padding: '14px 0 8px', fontSize: 12, color: 'var(--muted)' }}>
                  <span className="row" style={{ gap: 6 }}><span className="dot" style={{ width: 12, height: 12, flexBasis: 12 }} />Paid</span>
                  <span className="row" style={{ gap: 6 }}><span className="dot unpaid" style={{ width: 12, height: 12, flexBasis: 12 }} />Unpaid</span>
                </div>
              )}
            </section>
          </>
        )}
        <p className="muted" style={{ fontSize: 12, padding: '4px 8px' }}>Paid through NoBroker or bank transfer? It can take a few days to show here after the treasurer matches the bank statement.</p>
      </div>
    </div>
  )
}
