'use client'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ChevronLeft, Droplet, Paperclip, Sparkles, UserRound, Wrench, Zap, Package } from 'lucide-react'
import { dayMonth, money, monthLabel, moneyShort } from '@/lib/money'
import { expenseGroup, normalizeExpenseCategory, GROUP_TONE, type ExpenseGroup } from '@/lib/categories'
import { useResident } from '@/components/resident/ResidentContext'
import { MonthStrip } from '@/components/resident/Shell'

const ICONS: Record<ExpenseGroup, typeof Zap> = { Utilities: Zap, Staff: UserRound, Repairs: Wrench, Supplies: Package, Events: Sparkles, Other: Package }
const PAGE = 8

function iconFor(category: string, group: ExpenseGroup) {
  if (/kaveri|bwss|water/i.test(category)) return Droplet
  return ICONS[group]
}

export default function Spending() {
  const { summary, month } = useResident()
  const [filter, setFilter] = useState<ExpenseGroup | 'All'>('All')
  const [shown, setShown] = useState(PAGE)

  const items = useMemo(() => (summary?.expenses || []).map(x => {
    const category = normalizeExpenseCategory(x.category)
    return { ...x, category, group: expenseGroup(category) }
  }), [summary])

  const groups = useMemo(() => {
    const present = new Set(items.map(i => i.group))
    return (['Utilities', 'Staff', 'Repairs', 'Supplies', 'Events', 'Other'] as ExpenseGroup[]).filter(g => present.has(g))
  }, [items])

  const visible = filter === 'All' ? items : items.filter(i => i.group === filter)
  const byDate = useMemo(() => {
    const map = new Map<string, typeof visible>()
    for (const x of visible.slice(0, shown)) {
      const k = String(x.expense_date).slice(0, 10)
      if (!map.has(k)) map.set(k, [])
      map.get(k)!.push(x)
    }
    return [...map.entries()]
  }, [visible, shown])

  if (!summary) return null
  const trend = summary.trend || []
  const maxT = Math.max(...trend.map(t => t.total_expenses), 1)
  const prev = trend.length > 1 ? trend[trend.length - 2].total_expenses : 0
  const change = prev ? Math.round(((summary.total_expenses - prev) / prev) * 100) : null
  const peak = trend.reduce((a, b) => (b.total_expenses > a.total_expenses ? b : a), trend[0] || { month, total_expenses: 0 })
  const others = trend.filter(t => t.month !== peak.month && t.total_expenses > 0)
  const avgOthers = others.length ? others.reduce((s, t) => s + t.total_expenses, 0) / others.length : 0
  const spike = avgOthers && peak.total_expenses > avgOthers * 1.8 ? peak : null
  const filteredTotal = visible.reduce((s, x) => s + Number(x.amount || 0), 0)

  return (
    <div className="screen">
      <header className="page-head">
        <Link href="/resident" className="icon-btn" aria-label="Back to home"><ChevronLeft size={20} aria-hidden="true" /></Link>
        <h1>Spending</h1>
      </header>
      <MonthStrip />

      <div className="stack">
        <section className="panel rise">
          <div className="eyebrow">Spent in {monthLabel(month, 'long')}</div>
          <div className="mid-num">{money(summary.total_expenses)}</div>
          <div className="sub" style={{ marginTop: 4 }}>
            {change !== null && <><span className={change > 0 ? 'down' : 'up'}>{change > 0 ? '▲' : '▼'} {Math.abs(change)}%</span> vs {monthLabel(trend[trend.length - 2].month)} · </>}
            {items.length} expense{items.length === 1 ? '' : 's'}
          </div>
          {trend.length > 0 && <>
            <div className="cols" role="img" aria-label={`Monthly spending: ${trend.map(t => `${monthLabel(t.month)} ${money(t.total_expenses)}`).join(', ')}`}>
              {trend.map(t => (
                <div key={t.month} className={`col${t.month === month ? ' current' : ''}`}>
                  <span>{moneyShort(t.total_expenses).replace('₹', '')}</span>
                  <i className="grow-y" style={{ height: `${Math.max(4, (t.total_expenses / maxT) * 100)}px` }} />
                </div>
              ))}
            </div>
            <div className="col-axis" aria-hidden="true">{trend.map(t => <span key={t.month} style={t.month === month ? { color: 'var(--text)' } : undefined}>{monthLabel(t.month).toUpperCase()}</span>)}</div>
            {spike && <div className="note" style={{ marginTop: 14 }}>{monthLabel(spike.month, 'long')} was the highest month at {money(spike.total_expenses)}.</div>}
          </>}
        </section>

        {groups.length > 1 && (
          <div className="filters" role="group" aria-label="Filter by category">
            {(['All', ...groups] as const).map(g => (
              <button key={g} type="button" className="filter" aria-pressed={filter === g} onClick={() => { setFilter(g); setShown(PAGE) }}>{g}</button>
            ))}
          </div>
        )}

        {items.length === 0 ? (
          <div className="empty"><b>No expenses yet</b>Nothing has been spent in {monthLabel(month, 'long')}.</div>
        ) : (
          <section className="panel" style={{ padding: '6px 18px 14px' }} aria-label="Expenses">
            {filter !== 'All' && <div className="spread" style={{ padding: '12px 0 0' }}><span className="sub">{filter}</span><b className="mono">{money(filteredTotal)}</b></div>}
            {byDate.map(([date, rows]) => (
              <div key={date}>
                <div className="group-label">{dayMonth(date).toUpperCase()}</div>
                <div className="list">
                  {rows.map((x, i) => {
                    const Icon = iconFor(x.category, x.group)
                    return (
                      <div className="list-row" key={`${date}-${i}`}>
                        <span className={`badge-box ${GROUP_TONE[x.group]}`}><Icon size={18} aria-hidden="true" /></span>
                        <div className="row-main">
                          <div className="row-title">{x.description || x.category}</div>
                          <div className="row-sub">{x.category}{x.payment_mode ? ` · ${x.payment_mode}` : ''}
                            {x.bill_url && <> · <a href={x.bill_url} target="_blank" rel="noreferrer"><Paperclip size={11} aria-hidden="true" /> bill</a></>}</div>
                        </div>
                        <div className="row-amt">{money(Number(x.amount))}</div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
            {visible.length > shown && (
              <button type="button" className="btn secondary block" style={{ marginTop: 8 }} onClick={() => setShown(s => s + PAGE)}>Show {Math.min(PAGE, visible.length - shown)} more</button>
            )}
          </section>
        )}
      </div>
    </div>
  )
}
