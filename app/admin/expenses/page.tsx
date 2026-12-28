'use client'
import Link from 'next/link'
import { Suspense, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { ChevronLeft, ChevronRight, Download, Paperclip, Pencil, Plus, Trash2 } from 'lucide-react'
import { dayMonth, money, monthYear, shiftMonth, ym } from '@/lib/money'
import { normalizeExpenseCategory } from '@/lib/categories'

type Expense = { id: string, expense_date: string, category: string, vendor_name: string, amount: number, payment_mode: string, paid_by: string, description: string, bill_url: string, status: string }

function ExpensesList() {
  const params = useSearchParams()
  const [month, setMonth] = useState(params.get('month') || ym())
  const [items, setItems] = useState<Expense[]>([])
  const [loaded, setLoaded] = useState(false)
  const [msg, setMsg] = useState<{ text: string, error?: boolean } | null>(null)

  async function load() {
    const r = await fetch(`/api/admin/expenses?month=${month}`)
    const j = await r.json().catch(() => ({}))
    if (r.ok) setItems(j.expenses || []); else setMsg({ text: j.error || 'Could not load expenses', error: true })
    setLoaded(true)
  }
  useEffect(() => { setLoaded(false); load() }, [month]) // eslint-disable-line react-hooks/exhaustive-deps

  async function remove(x: Expense) {
    if (!window.confirm(`Delete this expense?\n\n${x.category} · ${money(Number(x.amount))}\nThis cannot be undone.`)) return
    const r = await fetch(`/api/admin/expenses?id=${encodeURIComponent(x.id)}`, { method: 'DELETE' })
    if (r.ok) { setMsg({ text: 'Expense deleted' }); load() } else { const j = await r.json().catch(() => ({})); setMsg({ text: j.error || 'Could not delete', error: true }) }
  }

  const total = items.reduce((s, x) => s + Number(x.amount), 0)
  const byCategory = useMemo(() => {
    const map = new Map<string, number>()
    items.forEach(x => { const k = normalizeExpenseCategory(x.category); map.set(k, (map.get(k) || 0) + Number(x.amount || 0)) })
    return [...map.entries()].sort((a, b) => b[1] - a[1])
  }, [items])
  const csv = 'Date,Category,Vendor,Amount,Payment Mode,Paid By,Description,Status\n' + items.map(x => [x.expense_date, x.category, x.vendor_name, x.amount, x.payment_mode, x.paid_by, x.description, x.status].map(v => `"${String(v || '').replaceAll('"', '""')}"`).join(',')).join('\n')
  const isCurrent = month >= ym()

  return (
    <main className="wrap narrow">
      <div className="spread" style={{ marginTop: 4 }}>
        <button type="button" className="icon-btn" aria-label="Previous month" onClick={() => setMonth(m => shiftMonth(m, -1))}><ChevronLeft size={18} /></button>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 20 }}>{monthYear(month)}</h1>
          <label className="sr-only" htmlFor="pick-month">Choose month</label>
          <input id="pick-month" type="month" value={month} onChange={e => e.target.value && setMonth(e.target.value)} style={{ minHeight: 32, padding: '2px 8px', fontSize: 12, marginTop: 6, width: 150, textAlign: 'center' }} />
        </div>
        <button type="button" className="icon-btn" aria-label="Next month" disabled={isCurrent} style={isCurrent ? { opacity: .35 } : undefined} onClick={() => setMonth(m => shiftMonth(m, 1))}><ChevronRight size={18} /></button>
      </div>

      <section className="panel" style={{ marginTop: 16 }}>
        <div className="spread baseline"><span className="eyebrow">Total spent</span><span className="sub">{items.length} entr{items.length === 1 ? 'y' : 'ies'}</span></div>
        <div className="mid-num">{money(total)}</div>
        {byCategory.length > 0 && (
          <div className="bars" style={{ marginTop: 14, gap: 10 }}>
            {byCategory.slice(0, 5).map(([cat, amt]) => (
              <div key={cat}><div className="bar-top"><span>{cat}</span><b>{money(amt)}</b></div>
                <div className="bar-track"><div className="bar-fill" style={{ width: `${(amt / byCategory[0][1]) * 100}%`, background: 'var(--accent)' }} /></div></div>
            ))}
          </div>
        )}
      </section>

      <div className="grid2" style={{ marginTop: 12, gridTemplateColumns: 'repeat(2,minmax(0,1fr))' }}>
        <Link href="/admin/expenses/new" className="btn"><Plus size={18} aria-hidden="true" /> Add expense</Link>
        <a className="btn secondary" download={`expenses-${month}.csv`} href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}><Download size={16} aria-hidden="true" /> CSV</a>
      </div>

      {msg && <div className={`flash${msg.error ? ' error' : ''}`} style={{ marginTop: 12 }} role="status">{msg.text}</div>}

      <section className="panel" style={{ marginTop: 12, padding: '6px 16px' }} aria-label="Expenses">
        {!loaded ? <p className="muted" style={{ padding: 16 }}>Loading…</p>
          : items.length === 0 ? <p className="muted" style={{ padding: '18px 4px' }}>No expenses in {monthYear(month)} yet.</p>
          : <div className="list">
            {items.map(x => (
              <div className="list-row" key={x.id} style={{ alignItems: 'flex-start' }}>
                <span className="badge-box" aria-hidden="true">{String(x.expense_date).slice(8, 10)}</span>
                <div className="row-main">
                  <div className="spread" style={{ alignItems: 'flex-start' }}>
                    <div className="row-title">{x.description || normalizeExpenseCategory(x.category)}</div>
                    <div className="row-amt">{money(Number(x.amount))}</div>
                  </div>
                  <div className="row-sub">{normalizeExpenseCategory(x.category)} · {dayMonth(x.expense_date)}{x.payment_mode ? ` · ${x.payment_mode}` : ''}{x.vendor_name ? ` · ${x.vendor_name}` : ''}</div>
                  <div className="row-actions" style={{ marginTop: 8 }}>
                    <Link className="mini-btn" href={`/admin/expenses/new?id=${encodeURIComponent(x.id)}&month=${month}`}><Pencil size={13} aria-hidden="true" /> Edit</Link>
                    {x.bill_url && <a className="mini-btn" href={x.bill_url} target="_blank" rel="noreferrer"><Paperclip size={13} aria-hidden="true" /> Bill</a>}
                    <button type="button" className="mini-btn danger" onClick={() => remove(x)} aria-label={`Delete ${x.description || x.category}`}><Trash2 size={13} aria-hidden="true" /> Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>}
      </section>
    </main>
  )
}

export default function ExpensesPage() {
  return <Suspense fallback={null}><ExpensesList /></Suspense>
}
