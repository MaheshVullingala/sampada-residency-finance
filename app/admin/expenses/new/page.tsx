'use client'
import { Suspense, useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Link2 } from 'lucide-react'
import { dayMonth, money, shiftMonth, ym } from '@/lib/money'
import { normalizeExpenseCategory } from '@/lib/categories'

type Category = { id: number, name: string }
type Expense = { id: string, expense_date: string, category: string, vendor_name: string, amount: number, payment_mode: string, paid_by: string, description: string, bill_url: string, status: string }
const MODES = ['Bank Transfer', 'UPI', 'Cash', 'Cheque']
const QUICK = 7

function today() {
  const d = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function ExpenseForm() {
  const router = useRouter()
  const params = useSearchParams()
  const editId = params.get('id') || ''
  const editMonth = params.get('month') || ''
  const [categories, setCategories] = useState<Category[]>([])
  const [recent, setRecent] = useState<Expense[]>([])
  const [showAll, setShowAll] = useState(false)
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('')
  const [date, setDate] = useState(today())
  const [mode, setMode] = useState('Bank Transfer')
  const [description, setDescription] = useState('')
  const [vendor, setVendor] = useState('')
  const [paidBy, setPaidBy] = useState('')
  const [billUrl, setBillUrl] = useState('')
  const [msg, setMsg] = useState<{ text: string, error?: boolean } | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    fetch('/api/admin/expense-categories').then(r => r.json()).then(j => setCategories(j.categories || [])).catch(() => setMsg({ text: 'Could not load categories', error: true }))
    const m = ym()
    Promise.all([m, shiftMonth(m, -1)].map(x => fetch(`/api/admin/expenses?month=${x}`).then(r => r.json()).catch(() => ({}))))
      .then(rs => setRecent(rs.flatMap((r: any) => r.expenses || [])))
  }, [])

  useEffect(() => {
    if (!editId || !editMonth) return
    fetch(`/api/admin/expenses?month=${editMonth}`).then(r => r.json()).then(j => {
      const x: Expense | undefined = (j.expenses || []).find((e: Expense) => e.id === editId)
      if (!x) { setMsg({ text: 'That expense was not found', error: true }); return }
      setAmount(String(x.amount)); setCategory(x.category); setDate(String(x.expense_date).slice(0, 10)); setMode(x.payment_mode || 'Bank Transfer')
      setDescription(x.description || ''); setVendor(x.vendor_name || ''); setPaidBy(x.paid_by || ''); setBillUrl(x.bill_url || '')
    })
  }, [editId, editMonth])

  // Most-used categories first, so the common ones are one tap away.
  const ordered = useMemo(() => {
    const freq = new Map<string, number>()
    for (const e of recent) freq.set(e.category, (freq.get(e.category) || 0) + 1)
    return [...categories].sort((a, b) => (freq.get(b.name) || 0) - (freq.get(a.name) || 0) || a.name.localeCompare(b.name))
  }, [categories, recent])
  const visibleCats = showAll ? ordered : ordered.slice(0, QUICK)
  if (category && !visibleCats.some(c => c.name === category) && ordered.some(c => c.name === category)) visibleCats.push(ordered.find(c => c.name === category)!)

  const duplicate = useMemo(() => {
    const amt = Number(amount)
    if (!amt || !category) return null
    const day = new Date(date).getTime()
    return recent.find(e => e.id !== editId && Number(e.amount) === amt && normalizeExpenseCategory(e.category) === normalizeExpenseCategory(category)
      && Math.abs(new Date(e.expense_date).getTime() - day) < 40 * 864e5) || null
  }, [amount, category, date, recent, editId])

  async function save(another: boolean) {
    if (!Number(amount) || !category || !date) { setMsg({ text: 'Amount, category and date are required', error: true }); return }
    setBusy(true); setMsg(null)
    const body = { id: editId || undefined, expense_date: date, category, vendor_name: vendor, amount, payment_mode: mode, paid_by: paidBy, description, bill_url: billUrl, status: 'approved' }
    const r = await fetch('/api/admin/expenses', { method: editId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const j = await r.json().catch(() => ({}))
    setBusy(false)
    if (!r.ok) { setMsg({ text: j.error || 'Could not save', error: true }); return }
    if (j.expense) setRecent(rs => [j.expense, ...rs.filter(x => x.id !== j.expense.id)])
    if (another && !editId) {
      setMsg({ text: `Saved ${money(Number(amount))} · ${category}` })
      setAmount(''); setDescription(''); setVendor(''); setBillUrl('')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      router.push(`/admin/expenses?month=${date.slice(0, 7)}`)
    }
  }

  return (
    <main className="screen no-nav" style={{ paddingBottom: 0 }}>
      <h1 className="sr-only">{editId ? 'Edit expense' : 'New expense'}</h1>
      <div className="amount-entry">
        <label htmlFor="amt" className="eyebrow">Amount</label>
        <div className="field">
          <span className="rupee" aria-hidden="true">₹</span>
          <input id="amt" inputMode="decimal" placeholder="0" value={amount} autoFocus={!editId}
            onChange={e => setAmount(e.target.value.replace(/[^0-9.]/g, ''))} aria-describedby="amt-words" />
        </div>
        <div className="underline" aria-hidden="true" />
        <div id="amt-words" className="sub" style={{ marginTop: 8, minHeight: 18 }}>{Number(amount) ? money(Number(amount)) : ' '}</div>
      </div>

      <div className="eyebrow" style={{ margin: '18px 4px 10px' }} id="cat-label">Category</div>
      <div className="cat-chips" role="group" aria-labelledby="cat-label">
        {visibleCats.map(c => <button key={c.id} type="button" className="cat-chip" aria-pressed={category === c.name} onClick={() => setCategory(c.name)}>{c.name}</button>)}
        {!showAll && ordered.length > QUICK && <button type="button" className="cat-chip" style={{ borderStyle: 'dashed', color: 'var(--muted)' }} onClick={() => setShowAll(true)}>+ {ordered.length - QUICK} more</button>}
        {categories.length === 0 && <span className="muted" style={{ fontSize: 13 }}>Loading categories…</span>}
      </div>

      <div className="field-list" style={{ marginTop: 20 }}>
        <div className="field-row"><label htmlFor="dt">Date</label><input id="dt" type="date" value={date} onChange={e => setDate(e.target.value)} required /></div>
        <div className="field-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8, padding: '12px 16px' }}><span className="lbl" id="mode-label">Paid via</span>
          <div className="seg" role="group" aria-labelledby="mode-label">
            {MODES.map(m => <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>{m === 'Bank Transfer' ? 'Bank' : m}</button>)}
          </div></div>
        <div className="field-row"><label htmlFor="note">Note</label><input id="note" value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g. Kaveri bill · Dec" /></div>
        <div className="field-row"><label htmlFor="vendor">Vendor</label><input id="vendor" value={vendor} onChange={e => setVendor(e.target.value)} placeholder="Optional" /></div>
        <div className="field-row"><label htmlFor="paidby">Paid by</label><input id="paidby" value={paidBy} onChange={e => setPaidBy(e.target.value)} placeholder="Optional · who paid" /></div>
        <div className="field-row"><label htmlFor="bill"><Link2 size={13} aria-hidden="true" /> Bill link</label><input id="bill" type="url" inputMode="url" value={billUrl} onChange={e => setBillUrl(e.target.value)} placeholder="Paste a Drive / photo link" /></div>
      </div>

      {duplicate && (
        <div className="warn" style={{ marginTop: 14 }} role="status">
          Possible duplicate: {money(Number(duplicate.amount))} for {duplicate.category} is already logged on {dayMonth(duplicate.expense_date)}. Save only if this is a separate bill.
        </div>
      )}
      {msg && <div className={`flash${msg.error ? ' error' : ''}`} style={{ marginTop: 14 }} role={msg.error ? 'alert' : 'status'}>{msg.text}</div>}

      <div className="sticky-actions" style={{ marginTop: 18 }}>
        {editId
          ? <button type="button" className="btn secondary lg" onClick={() => router.back()}>Cancel</button>
          : <button type="button" className="btn secondary lg" disabled={busy} onClick={() => save(true)}>Save + add next</button>}
        <button type="button" className="btn lg" disabled={busy} onClick={() => save(false)}>{busy ? 'Saving…' : editId ? 'Update expense' : 'Save expense'}</button>
      </div>
    </main>
  )
}

export default function NewExpensePage() {
  return <Suspense fallback={null}><ExpenseForm /></Suspense>
}
