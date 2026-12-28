'use client'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { ym } from '@/lib/money'

export type Expense = { expense_date: string, category: string, vendor_name: string, amount: number, payment_mode: string, description: string, bill_url: string }
export type PendingDue = { flat_no: string, maintenance_pending: number, emergency_pending: number, other_pending: number, total_pending: number }
export type PendingItem = { flat_no: string, month: string, charge_type: string, amount: number }
export type CollectionEntry = { id: number, charge_type: string, amount: number, description: string }
export type Summary = {
  month: string, start_date?: string, has_data?: boolean, message?: string, flat_no?: string,
  opening_balance: number, maintenance_collected: number, total_expenses: number, closing_balance: number,
  expenses: Expense[], trend: { month: string, total_expenses: number }[],
  balance_trend?: { month: string, closing_balance: number, collected: number, spent: number }[],
  pending_dues?: PendingDue[], pending_items?: PendingItem[],
  collection?: { amount_per_flat: number, total_flats: number, paid_flats: number },
  maintenance_months?: string[],
  collections_by_type?: { charge_type: string, amount: number }[], collection_entries?: CollectionEntry[],
  bank_statement?: { file_name: string, file_url: string } | null
}
export type FixedDeposit = { id: string, bank_name: string, fd_reference: string, amount: number, start_date: string, maturity_date: string | null, interest_rate: number | null }
type Notice = { title: string, message: string, active: boolean }
type Status = 'loading' | 'signed-out' | 'ready' | 'error'

type Ctx = {
  status: Status, month: string, setMonth: (m: string) => void, summary: Summary | null,
  fds: FixedDeposit[], fdTotal: number, notice: Notice | null, dismissNotice: () => void,
  signIn: (flat: string) => Promise<string | null>, signOut: () => Promise<void>, reload: () => void,
}

const ResidentCtx = createContext<Ctx | null>(null)

export function useResident() {
  const ctx = useContext(ResidentCtx)
  if (!ctx) throw new Error('useResident must be used inside ResidentProvider')
  return ctx
}

const MONTH_KEY = 'sampada.month'

export function ResidentProvider({ children }: { children: React.ReactNode }) {
  const [month, setMonthState] = useState(ym())
  const [status, setStatus] = useState<Status>('loading')
  const [summary, setSummary] = useState<Summary | null>(null)
  const [fds, setFds] = useState<FixedDeposit[]>([])
  const [fdTotal, setFdTotal] = useState(0)
  const [notice, setNotice] = useState<Notice | null>(null)
  const noticeChecked = useRef(false)
  const req = useRef(0)

  useEffect(() => {
    try { const saved = sessionStorage.getItem(MONTH_KEY); if (saved && /^\d{4}-\d{2}$/.test(saved)) setMonthState(saved) } catch { /* storage unavailable */ }
  }, [])

  const setMonth = useCallback((m: string) => {
    setMonthState(m)
    try { sessionStorage.setItem(MONTH_KEY, m) } catch { /* storage unavailable */ }
  }, [])

  const loadNotice = useCallback(async () => {
    if (noticeChecked.current) return
    noticeChecked.current = true
    try {
      if (sessionStorage.getItem('sampada.notice.seen')) return
    } catch { /* storage unavailable */ }
    const r = await fetch('/api/resident/notice')
    if (!r.ok) return
    const j = await r.json()
    if (j.notice?.active && j.notice?.message) setNotice(j.notice)
  }, [])

  const load = useCallback(async (m: string) => {
    const id = ++req.current
    const [s, f] = await Promise.all([
      fetch(`/api/resident/summary?month=${m}`),
      fetch(`/api/resident/fixed-deposits?month=${m}`),
    ])
    if (id !== req.current) return
    if (s.status === 401) { setStatus('signed-out'); setSummary(null); return }
    if (!s.ok) { setStatus('error'); return }
    setSummary(await s.json())
    if (f.ok) { const fj = await f.json(); setFds(fj.fixed_deposits || []); setFdTotal(Number(fj.total || 0)) }
    setStatus('ready')
    loadNotice()
  }, [loadNotice])

  useEffect(() => { load(month) }, [month, load])

  const signIn = useCallback(async (flat: string) => {
    const r = await fetch('/api/resident/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ flat_no: flat }) })
    if (!r.ok) { const j = await r.json().catch(() => ({})); return j.error || 'That flat number was not found.' }
    setStatus('loading')
    await load(month)
    return null
  }, [load, month])

  const signOut = useCallback(async () => {
    await fetch('/api/resident/logout', { method: 'POST' })
    setSummary(null)
    setStatus('signed-out')
  }, [])

  const dismissNotice = useCallback(() => {
    setNotice(null)
    try { sessionStorage.setItem('sampada.notice.seen', '1') } catch { /* storage unavailable */ }
  }, [])

  const value = useMemo<Ctx>(() => ({
    status, month, setMonth, summary, fds, fdTotal, notice, dismissNotice, signIn, signOut, reload: () => load(month),
  }), [status, month, setMonth, summary, fds, fdTotal, notice, dismissNotice, signIn, signOut, load])

  return <ResidentCtx.Provider value={value}>{children}</ResidentCtx.Provider>
}
