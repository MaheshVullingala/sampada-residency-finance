import Link from 'next/link'
import TopBar from '@/components/TopBar'

export default function Home(){
 return <><TopBar/><main className="wrap">
  <section className="home-hero">
   <div className="home-copy"><span className="eyebrow">YOUR COMMUNITY · YOUR FINANCES</span><h1>Everything about your apartment finances, in one place.</h1><p>Clear monthly statements, transparent expenses and easy access to association updates.</p><div className="home-actions"><Link className="btn" href="/resident">View Resident Statement <span aria-hidden="true">→</span></Link><Link className="home-admin-link" href="/admin">Treasurer login</Link></div></div>
   <div className="home-art" aria-hidden="true"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="building"><div className="building-roof"/><div className="building-body"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><div className="building-base"/></div><div className="art-caption"><span className="art-dot"/> Sampada Residency <small>Bengaluru</small></div></div>
  </section>
  <section className="home-intro"><div><span className="eyebrow">A BETTER VIEW OF THE NUMBERS</span><h2>Simple. Transparent. Accessible.</h2></div><p>Designed to make society finances easy to understand on any device, especially your phone.</p></section>
  <section className="home-features"><Link href="/resident" className="feature-card"><span className="feature-icon">₹</span><h3>Monthly statements</h3><p>Review collections, expenses and closing balances month by month.</p><span className="feature-arrow">Explore statements →</span></Link><Link href="/resident" className="feature-card"><span className="feature-icon">↗</span><h3>Expense transparency</h3><p>See where association funds are being spent with clear descriptions.</p><span className="feature-arrow">View expenses →</span></Link><Link href="/admin" className="feature-card"><span className="feature-icon">⌘</span><h3>Treasurer workspace</h3><p>Manage expenses, collections, dues and association records.</p><span className="feature-arrow">Open admin →</span></Link></section>
  <footer className="home-footer">© 2026 Sampada Residency · Bengaluru</footer>
 </main></>
}
