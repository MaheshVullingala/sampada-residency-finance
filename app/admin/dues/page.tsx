'use client'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { money, ym } from '@/lib/money'

type Charge={id:string,month:string,charge_type:string,amount:number,notes:string|null}
type Payment={id:string,charge_id:string,flat_no:string,amount_due:number,status:string,paid_date:string|null}

export default function DuesPage(){
 const [charges,setCharges]=useState<Charge[]>([])
 const [selectedChargeId,setSelectedChargeId]=useState('')
 const [payments,setPayments]=useState<Payment[]>([])
 const [selected,setSelected]=useState<string[]>([])
 const [filter,setFilter]=useState<'all'|'pending'|'paid'>('all')
 const [message,setMessage]=useState('')
 const [formKey,setFormKey]=useState(0)

 async function load(chargeId=selectedChargeId){
  const query=chargeId?`?charge_id=${chargeId}`:''
  const r=await fetch(`/api/admin/dues${query}`); const j=await r.json()
  if(!r.ok){setMessage(j.error||'Unable to load charges'); return}
  setCharges(j.charges||[]); setPayments(j.payments||[])
  if(!chargeId && j.charges?.length){setSelectedChargeId(j.charges[0].id)}
 }
 useEffect(()=>{load('')},[])
 useEffect(()=>{if(selectedChargeId){load(selectedChargeId);setSelected([])}},[selectedChargeId])

 async function createCharge(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault(); setMessage('Saving...')
  const body=Object.fromEntries(new FormData(e.currentTarget).entries())
  const r=await fetch('/api/admin/dues',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  const j=await r.json().catch(()=>({}))
  if(!r.ok){setMessage(j.error||'Unable to create charge');return}
  setMessage('Charge created'); setFormKey(k=>k+1); await load(''); setSelectedChargeId(j.charge.id)
 }
 async function mark(mode:'paid'|'unpaid', flats=selected){
  if(!selectedChargeId||flats.length===0){setMessage('Select at least one flat');return}
  const r=await fetch('/api/admin/dues',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({charge_id:selectedChargeId,flat_nos:flats,mode})})
  const j=await r.json().catch(()=>({}))
  if(!r.ok){setMessage(j.error||'Unable to update status');return}
  setMessage(mode==='paid'?'Marked as paid':'Marked as unpaid'); setSelected([]); await load(selectedChargeId)
 }
 async function deleteCharge(){
  if(!selectedChargeId||!confirm('Delete this charge and all its flat payment statuses?'))return
  const r=await fetch(`/api/admin/dues?id=${selectedChargeId}`,{method:'DELETE'}); const j=await r.json().catch(()=>({}))
  if(!r.ok){setMessage(j.error||'Unable to delete charge');return}
  setSelectedChargeId(''); setPayments([]); setMessage('Charge deleted'); await load('')
 }
 const visible=useMemo(()=>payments.filter(p=>filter==='all'||(filter==='paid'?p.status==='Paid':p.status!=='Paid')),[payments,filter])
 const allSelected=visible.length>0&&visible.every(p=>selected.includes(p.flat_no))
 function toggle(flat:string){setSelected(v=>v.includes(flat)?v.filter(x=>x!==flat):[...v,flat])}
 function toggleVisible(){setSelected(allSelected?selected.filter(x=>!visible.some(p=>p.flat_no===x)):[...new Set([...selected,...visible.map(p=>p.flat_no)])])}

 const paidCount=payments.filter(p=>p.status==='Paid').length
 const pendingAmt=payments.filter(p=>p.status!=='Paid').reduce((s,p)=>s+Number(p.amount_due||0),0)
 const current=charges.find(c=>c.id===selectedChargeId)

 return <main className="wrap narrow">
  <div className="header"><div><h1>Mark flats paid</h1><p className="muted">Tap flats to select them, then mark them paid or unpaid. These statuses drive pending dues only, not income.</p></div></div>

  <section className="panel">
   <label htmlFor="charge-pick">Charge</label>
   <select id="charge-pick" value={selectedChargeId} onChange={e=>setSelectedChargeId(e.target.value)}><option value="">Choose a charge</option>{charges.map(c=><option key={c.id} value={c.id}>{c.month} · {c.charge_type} · {money(Number((c as any).amount_per_flat??c.amount))}</option>)}</select>
   {current&&payments.length>0&&<div className="row" style={{marginTop:16,gap:10}}>
    <div className="tile" style={{flex:1}}><div className="tile-label" style={{marginTop:0}}>Paid</div><div className="tile-value up">{paidCount} / {payments.length}</div></div>
    <div className="tile" style={{flex:1}}><div className="tile-label" style={{marginTop:0}}>Pending</div><div className="tile-value down">{money(pendingAmt)}</div></div>
   </div>}
  </section>

  {message&&<div className="flash" style={{marginTop:12}} role="status">{message}</div>}

  {selectedChargeId&&<section className="panel" style={{marginTop:12}}>
   <div className="spread" style={{marginBottom:12}}>
    <div className="seg" role="group" aria-label="Filter flats" style={{flex:1}}>
     {(['all','pending','paid'] as const).map(f=><button key={f} type="button" aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f==='all'?'All':f==='pending'?'Pending':'Paid'}</button>)}
    </div>
   </div>
   <div className="spread" style={{marginBottom:10}}><span className="sub">{selected.length?`${selected.length} selected`:'Tap flats to select'}</span><button type="button" className="mini-btn" onClick={toggleVisible}>{allSelected?'Clear visible':'Select visible'}</button></div>
   {visible.length===0?<p className="muted">No flats match this filter.</p>:
   <div role="group" aria-label="Flats" style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:8}}>
    {visible.map(p=>{const on=selected.includes(p.flat_no);const paid=p.status==='Paid';return <button key={p.id} type="button" aria-pressed={on} onClick={()=>toggle(p.flat_no)}
      aria-label={`${p.flat_no}, ${paid?'paid':'pending'}${on?', selected':''}`}
      style={{minHeight:64,borderRadius:16,cursor:'pointer',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:4,
       border:on?'2px solid var(--text)':`1px solid ${paid?'var(--good-line)':'rgba(255,138,107,.45)'}`,
       background:paid?'rgba(67,96,26,.35)':'var(--coral-soft)',color:'var(--text)'}}>
      <b className="mono" style={{fontSize:16}}>{p.flat_no}</b><small style={{fontSize:10,color:paid?'var(--good-ink)':'#F4B9A6',fontWeight:600}}>{paid?'PAID':'DUE'}</small></button>})}
   </div>}
   <button type="button" className="btn danger block" style={{marginTop:18}} onClick={deleteCharge}>Delete this charge</button>
  </section>}

  {selected.length>0&&<div className="sticky-actions" style={{position:'sticky'}}>
   <button type="button" className="btn secondary lg" onClick={()=>mark('unpaid')}>Mark unpaid</button>
   <button type="button" className="btn lg" onClick={()=>mark('paid')}>Mark {selected.length} paid</button>
  </div>}

  <details className="panel" style={{marginTop:12}}>
   <summary style={{cursor:'pointer',fontWeight:700,minHeight:28}}>Raise a new charge</summary>
   <form key={formKey} onSubmit={createCharge} className="grid" style={{marginTop:14}}>
    <div><label htmlFor="c-month">Month</label><input id="c-month" name="month" type="month" defaultValue={ym()} required/></div>
    <div><label htmlFor="c-type">Charge type</label><select id="c-type" name="charge_type"><option>Monthly Maintenance</option><option>Emergency Fund</option><option>Others</option></select></div>
    <div><label htmlFor="c-amt">Amount per flat</label><input id="c-amt" name="amount" type="number" min="0.01" step="0.01" inputMode="decimal" required/></div>
    <div><label htmlFor="c-notes">Notes</label><input id="c-notes" name="notes" placeholder="Optional"/></div>
    <button className="btn">Create charge for all flats</button>
   </form>
  </details>
 </main>
}
