import Link from 'next/link'
import { redirect } from 'next/navigation'
import crypto from 'crypto'
import { ArrowUp, Banknote, BarChart3, Building2, CheckSquare, Clock3, Eye, FileUp, LockKeyhole, LogOut, Megaphone, Plus, Settings, Sparkles } from 'lucide-react'
import { isAdmin, setAdminCookie, clearAdminCookie } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { money, monthLabel, moneyShort, ym } from '@/lib/money'

function samePassword(given: string, expected?: string) {
  if (!expected) return false
  const a = crypto.createHash('sha256').update(given).digest()
  const b = crypto.createHash('sha256').update(expected).digest()
  return crypto.timingSafeEqual(a, b)
}

async function login(formData: FormData) {
  'use server'
  const p = String(formData.get('password') || '')
  if (samePassword(p, process.env.ADMIN_PASSWORD)) { await setAdminCookie(); redirect('/admin') }
  redirect('/admin?error=1')
}
async function logout() { 'use server'; await clearAdminCookie(); redirect('/admin') }

function nextMonthStart(m: string) {
  const [y, mo] = m.split('-').map(Number)
  return new Date(Date.UTC(y, mo, 1)).toISOString().slice(0, 10)
}

async function loadDashboard() {
  const month = ym()
  const sb = supabaseAdmin()
  const [inc, exp, charge, statement, settings, pending] = await Promise.all([
    sb.from('monthly_income').select('amount').eq('month', month),
    sb.from('expenses').select('amount,expense_date').eq('status', 'approved').gte('expense_date', `${month}-01`).lt('expense_date', nextMonthStart(month)),
    sb.from('charges').select('id,amount_per_flat').eq('month', month).eq('charge_type', 'Monthly Maintenance').maybeSingle(),
    sb.from('bank_statements').select('id').eq('month', month).maybeSingle(),
    sb.from('app_settings').select('resident_notice_title,resident_notice_active').eq('id', 1).maybeSingle(),
    sb.from('flat_charge_payments').select('flat_no,amount_due,status').neq('status', 'Paid'),
  ])
  const failed = [inc, exp, charge, statement, settings, pending].find(r => r.error)
  if (failed?.error) throw new Error(`Could not load dashboard data: ${failed.error.message}`)
  let unpaidThisMonth: number | null = null
  if (charge.data?.id) {
    const { count } = await sb.from('flat_charge_payments').select('id', { count: 'exact', head: true }).eq('charge_id', charge.data.id).neq('status', 'Paid')
    unpaidThisMonth = count ?? 0
  }
  const pendingRows = pending.data || []
  return {
    month,
    collected: (inc.data || []).reduce((s, r) => s + Number(r.amount || 0), 0),
    spent: (exp.data || []).reduce((s, r) => s + Number(r.amount || 0), 0),
    expenseCount: (exp.data || []).length,
    chargeRaised: Boolean(charge.data?.id),
    perFlat: Number(charge.data?.amount_per_flat || 0),
    unpaidThisMonth,
    hasStatement: Boolean(statement.data?.id),
    noticeActive: Boolean(settings.data?.resident_notice_active),
    noticeTitle: String(settings.data?.resident_notice_title || ''),
    pendingTotal: pendingRows.reduce((s, r) => s + Number(r.amount_due || 0), 0),
    pendingFlats: new Set(pendingRows.map(r => r.flat_no)).size,
  }
}

function greeting() {
  const h = Number(new Date().toLocaleString('en-IN', { hour: 'numeric', hour12: false, timeZone: 'Asia/Kolkata' }))
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const ok = await isAdmin()
  const sp = await searchParams
  if (!ok) {
    return (
      <main className="entry">
        <div className="glow-a" aria-hidden="true" /><div className="glow-b" aria-hidden="true" />
        <form action={login} className="entry-inner">
          <div className="brandmark"><span className="mark" style={{ width: 42, height: 42, fontSize: 21 }}>S</span><span><b>Sampada Residency</b><small>Treasurer access</small></span></div>
          <h1 className="rise">Treasurer<br /><em>sign-in.</em></h1>
          <p className="lede rise d1">Add expenses, record collections, mark flats paid and publish statements.</p>
          <div className="picker rise d2">
            <label htmlFor="admin-pw" className="eyebrow">Admin password</label>
            <input id="admin-pw" name="password" type="password" autoComplete="current-password" required style={{ height: 56 }} />
          </div>
          {sp.error && <p className="entry-error" role="alert">That password didn’t match. Try again.</p>}
          <button className="btn lg block rise d3" style={{ marginTop: 18 }}>Sign in</button>
          <div className="entry-foot"><LockKeyhole size={14} aria-hidden="true" /> Session lasts 8 hours on this device</div>
          <div style={{ flex: 1 }} />
          <Link href="/resident" className="link-btn" style={{ alignSelf: 'center', color: 'var(--muted)', marginTop: 28 }}>Resident view</Link>
        </form>
      </main>
    )
  }

  let d: Awaited<ReturnType<typeof loadDashboard>> | null = null
  let loadError = ''
  try { d = await loadDashboard() } catch (e: any) { loadError = e?.message || 'Could not load the dashboard' }
  const mName = d ? monthLabel(d.month, 'long') : ''

  return (
    <main className="screen no-nav">
      <header className="topline">
        <div className="row">
          <span className="avatar" aria-hidden="true">TR</span>
          <div><small className="muted" style={{ display: 'block' }}>Treasurer</small><b style={{ fontSize: 16, letterSpacing: '-.3px' }}>{greeting()}</b></div>
        </div>
        <form action={logout}><button className="icon-btn" aria-label="Sign out"><LogOut size={18} aria-hidden="true" /></button></form>
      </header>

      {loadError && <div className="flash error" style={{ marginTop: 12 }}>{loadError}</div>}

      {d && (
        <section className="hero rise" style={{ marginTop: 14, padding: '18px 20px' }}>
          <div className="spread"><span className="eyebrow">{mName} so far</span><span className="status paid">LIVE</span></div>
          <div className="row" style={{ marginTop: 14, gap: 10, alignItems: 'stretch' }}>
            <div style={{ flex: 1 }}><div className="sub" style={{ fontSize: 11 }}>In</div><div className="mono" style={{ fontWeight: 700, fontSize: 17, marginTop: 2 }}>{moneyShort(d.collected)}</div></div>
            <div style={{ flex: 1 }}><div className="sub" style={{ fontSize: 11 }}>Out</div><div className="mono" style={{ fontWeight: 700, fontSize: 17, marginTop: 2 }}>{moneyShort(d.spent)}</div></div>
            <div style={{ flex: 1 }}><div className="sub" style={{ fontSize: 11 }}>Dues open</div><div className="mono down" style={{ fontWeight: 700, fontSize: 17, marginTop: 2 }}>{moneyShort(d.pendingTotal)}</div></div>
          </div>
        </section>
      )}

      <h2 className="section-label">Quick actions</h2>
      <div className="qa-grid rise d1">
        <Link href="/admin/expenses/new" className="qa primary"><Plus size={26} strokeWidth={2.4} aria-hidden="true" />Add expense</Link>
        <Link href="/admin/collections" className="qa"><ArrowUp size={26} color="#C6F432" aria-hidden="true" />Record collection</Link>
        <Link href="/admin/dues" className="qa"><CheckSquare size={26} color="#7C8CFF" aria-hidden="true" />Mark flats paid</Link>
        <Link href="/admin/collections#statement" className="qa"><FileUp size={26} color="#5FC8FF" aria-hidden="true" />Upload bank statement</Link>
      </div>

      {d && (
        <>
          <h2 className="section-label">Needs your attention</h2>
          <nav className="attn rise d2" aria-label="Needs your attention">
            {!d.chargeRaised ? (
              <Link href="/admin/dues"><span className="pip amber" /><span className="row-main"><span className="row-title" style={{ display: 'block' }}>{mName} maintenance not raised yet</span><span className="row-sub" style={{ display: 'block' }}>Create the charge so flats can be marked paid</span></span><span className="faint" aria-hidden="true">›</span></Link>
            ) : d.unpaidThisMonth ? (
              <Link href="/admin/dues"><span className="pip red" /><span className="row-main"><span className="row-title" style={{ display: 'block' }}>{d.unpaidThisMonth} flats haven’t paid {mName}</span><span className="row-sub" style={{ display: 'block' }}>{money(d.unpaidThisMonth * d.perFlat)} outstanding this month</span></span><span className="faint" aria-hidden="true">›</span></Link>
            ) : (
              <Link href="/admin/dues"><span className="pip green" /><span className="row-main"><span className="row-title" style={{ display: 'block' }}>Every flat has paid {mName}</span><span className="row-sub" style={{ display: 'block' }}>Nothing to chase this month</span></span><span className="faint" aria-hidden="true">›</span></Link>
            )}
            <Link href="/admin/collections#statement"><span className={`pip ${d.hasStatement ? 'green' : 'amber'}`} /><span className="row-main"><span className="row-title" style={{ display: 'block' }}>{d.hasStatement ? `${mName} statement is published` : `${mName} statement not uploaded`}</span><span className="row-sub" style={{ display: 'block' }}>{d.hasStatement ? 'Residents can open it from Home' : 'Residents won’t see a statement link yet'}</span></span><span className="faint" aria-hidden="true">›</span></Link>
            <Link href="/admin/expenses"><span className="pip" /><span className="row-main"><span className="row-title" style={{ display: 'block' }}>{d.expenseCount} expense{d.expenseCount === 1 ? '' : 's'} logged in {mName}</span><span className="row-sub" style={{ display: 'block' }}>{money(d.spent)} so far</span></span><span className="faint" aria-hidden="true">›</span></Link>
            <Link href="/admin/resident-notice"><span className={`pip ${d.noticeActive ? 'green' : ''}`} /><span className="row-main"><span className="row-title" style={{ display: 'block' }}>Resident notice is {d.noticeActive ? 'on' : 'off'}</span><span className="row-sub" style={{ display: 'block' }}>{d.noticeTitle || 'No notice written'}</span></span><span className="faint" aria-hidden="true">›</span></Link>
          </nav>
        </>
      )}

      <h2 className="section-label">Manage</h2>
      <nav className="manage-grid rise d3" aria-label="Manage">
        <Link href="/admin/expenses"><BarChart3 size={20} aria-hidden="true" />Expenses</Link>
        <Link href="/admin/collections"><Banknote size={20} aria-hidden="true" />Collections</Link>
        <Link href="/admin/dues"><Clock3 size={20} aria-hidden="true" />Charges</Link>
        <Link href="/admin/fixed-deposits"><LockKeyhole size={20} aria-hidden="true" />Deposits</Link>
        <Link href="/admin/flats"><Building2 size={20} aria-hidden="true" />Flats</Link>
        <Link href="/admin/resident-notice"><Megaphone size={20} aria-hidden="true" />Notice</Link>
        <Link href="/admin/report-views"><Eye size={20} aria-hidden="true" />Report views</Link>
        <Link href="/admin/ganesh"><Sparkles size={20} aria-hidden="true" />Ganesh</Link>
        <Link href="/admin/setup"><Settings size={20} aria-hidden="true" />Setup</Link>
      </nav>
      <p className="muted" style={{ fontSize: 12, margin: '12px 4px 0' }}>Also: <Link href="/admin/import">Import Excel</Link></p>

      <Link href="/resident" className="btn secondary block" style={{ marginTop: 18 }}>Preview what residents see →</Link>
    </main>
  )
}
