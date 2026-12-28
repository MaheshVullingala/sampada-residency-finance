'use client'
import Link from 'next/link'
import { useMemo } from 'react'
import { ArrowDown, ArrowUp, Download, FileText } from 'lucide-react'
import { dayMonth, money, monthLabel, monthYear, moneyShort } from '@/lib/money'
import { normalizeExpenseCategory } from '@/lib/categories'
import { useResident } from '@/components/resident/ResidentContext'
import { FlatChip, MonthStrip } from '@/components/resident/Shell'
import { Ring, Sparkline } from '@/components/resident/charts'

const BAR_COLORS = ['#C6F432', '#9FD22B', '#7C8CFF', '#5FC8FF', '#6F7C89']

export default function ResidentHome() {
  const { summary, month, fdTotal } = useResident()

  const topCategories = useMemo(() => {
    const map = new Map<string, number>()
    for (const x of summary?.expenses || []) {
      const k = normalizeExpenseCategory(x.category)
      map.set(k, (map.get(k) || 0) + Number(x.amount || 0))
    }
    const sorted = [...map.entries()].sort((a, b) => b[1] - a[1])
    const top = sorted.slice(0, 4)
    const rest = sorted.slice(4).reduce((s, [, v]) => s + v, 0)
    if (rest > 0) top.push(['Everything else', rest])
    return top
  }, [summary])

  if (!summary) return null
  const delta = summary.closing_balance - summary.opening_balance
  const bank = summary.closing_balance - fdTotal
  const trend = summary.balance_trend || []
  const expenses = summary.expenses || []
  const pending = [...(summary.pending_dues || [])].sort((a, b) => b.total_pending - a.total_pending)
  const pendingTotal = pending.reduce((s, x) => s + Number(x.total_pending || 0), 0)
  const col = summary.collection
  const maxCat = topCategories[0]?.[1] || 1
  const hotLine = (col?.amount_per_flat || 3000) * 3

  return (
    <div className="screen">
      <header className="topline">
        <div className="brandmark"><span className="mark" aria-hidden="true">S</span><span><b>Sampada</b><small>Residency · Bengaluru</small></span></div>
        <FlatChip />
      </header>
      <MonthStrip />

      {summary.has_data === false ? (
        <div className="empty rise"><b>Nothing for {monthYear(month)}</b>{summary.message}</div>
      ) : (
        <div className="stack">
          <section className="hero rise" aria-labelledby="funds-label">
            <div className="eyebrow" id="funds-label">Total association funds</div>
            <div className="big-num">{money(summary.closing_balance)}</div>
            <div className="sub">end of {monthYear(month)} · <span className={delta < 0 ? 'down' : 'up'}>{delta < 0 ? '▼' : '▲'} {money(Math.abs(delta))}</span> this month</div>
            {trend.length > 1 && <>
              <Sparkline values={trend.map(t => t.closing_balance)} label={`Funds over the last ${trend.length} months`} />
              <div className="axis" aria-hidden="true">{trend.map(t => <span key={t.month}>{monthLabel(t.month).toUpperCase()}</span>)}</div>
            </>}
            {fdTotal > 0 && <>
              <div className="split-bar" aria-hidden="true">
                <span style={{ flex: Math.max(bank, 0), background: 'var(--accent)' }} />
                <span style={{ flex: fdTotal, background: 'var(--violet)' }} />
              </div>
              <div className="legend">
                <div><div className="legend-label"><span className="swatch" style={{ background: 'var(--accent)' }} />Bank + cash</div><div className="legend-value">{money(bank)}</div></div>
                <div><div className="legend-label"><span className="swatch" style={{ background: 'var(--violet)' }} />Fixed deposit</div><div className="legend-value">{money(fdTotal)}</div></div>
              </div>
            </>}
          </section>

          <section className="tile-grid rise d1">
            <div className="tile">
              <div className="tile-icon in"><ArrowUp size={16} strokeWidth={2.4} aria-hidden="true" /></div>
              <div className="tile-label">Money in</div>
              <div className="tile-value">{money(summary.maintenance_collected)}</div>
              <div className="tile-note">{(summary.collections_by_type || []).map(c => c.charge_type).join(' · ') || 'Collections'}</div>
            </div>
            <div className="tile">
              <div className="tile-icon out"><ArrowDown size={16} strokeWidth={2.4} aria-hidden="true" /></div>
              <div className="tile-label">Money out</div>
              <div className="tile-value">{money(summary.total_expenses)}</div>
              <div className="tile-note">{expenses.length} expense{expenses.length === 1 ? '' : 's'}</div>
            </div>
          </section>

          {col && col.total_flats > 0 && (
            <section className="panel ring-row rise d2">
              <Ring value={col.paid_flats} total={col.total_flats} />
              <div>
                <div className="ring-title">{col.paid_flats} of {col.total_flats} flats paid</div>
                <p className="sub" style={{ marginTop: 6, lineHeight: 1.5 }}>
                  {col.total_flats - col.paid_flats > 0
                    ? `${col.total_flats - col.paid_flats} flats yet to pay ${monthLabel(month, 'long')} maintenance of ${money(col.amount_per_flat)}.`
                    : `Everyone has paid ${monthLabel(month, 'long')} maintenance.`}
                </p>
                <Link href="/resident/dues" className="link-btn">See pending dues →</Link>
              </div>
            </section>
          )}

          {topCategories.length > 0 && (
            <section className="panel rise d3">
              <div className="panel-head"><h2>Where {monthLabel(month, 'long')} went</h2><span className="meta">{money(summary.total_expenses)}</span></div>
              <div className="bars">
                {topCategories.map(([name, amt], i) => (
                  <div key={name}>
                    <div className="bar-top"><span>{name}</span><b>{money(amt)}</b></div>
                    <div className="bar-track"><div className="bar-fill grow" style={{ width: `${Math.max(3, (amt / maxCat) * 100)}%`, background: BAR_COLORS[Math.min(i, 4)] }} /></div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {pending.length > 0 && (
            <section className="panel rise d4" aria-labelledby="dues-h">
              <div className="panel-head"><h2 id="dues-h">Pending dues</h2><span className="mono" style={{ fontWeight: 700, color: 'var(--coral)' }}>{money(pendingTotal)}</span></div>
              <div className="panel-sub">Across {pending.length} flat{pending.length === 1 ? '' : 's'} · all months</div>
              <div className="chips">
                {pending.slice(0, 7).map(p => (
                  <span key={p.flat_no} className={`due-chip${p.total_pending >= hotLine ? ' hot' : ''}`}>{p.flat_no}<b>{moneyShort(p.total_pending)}</b></span>
                ))}
                {pending.length > 7 && <Link href="/resident/dues" className="due-chip more">+{pending.length - 7} more</Link>}
              </div>
            </section>
          )}

          {expenses.length > 0 && (
            <section className="panel rise d5" style={{ paddingBottom: 8 }}>
              <div className="panel-head"><h2>Latest expenses</h2><Link href="/resident/spending" className="link-btn">View all</Link></div>
              <div className="list">
                {expenses.slice(0, 4).map((x, i) => (
                  <div className="list-row" key={`${x.expense_date}-${i}`}>
                    <span className="badge-box" aria-hidden="true">{String(x.expense_date).slice(8, 10)}</span>
                    <div className="row-main"><div className="row-title">{x.description || normalizeExpenseCategory(x.category)}</div>
                      <div className="row-sub">{normalizeExpenseCategory(x.category)} · {dayMonth(x.expense_date)}</div></div>
                    <div className="row-amt">{money(Number(x.amount))}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {summary.bank_statement && (
            <a className="doc-link" href={summary.bank_statement.file_url} target="_blank" rel="noreferrer">
              <FileText size={22} color="#C6F432" aria-hidden="true" />
              <span style={{ flex: 1 }}><b style={{ display: 'block', fontSize: 14 }}>{monthLabel(month, 'long')} bank statement</b><small className="muted">{summary.bank_statement.file_name || 'Statement'} · opens in a new tab</small></span>
              <Download size={18} color="#C6F432" aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </div>
  )
}
