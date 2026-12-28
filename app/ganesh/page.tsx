'use client'
import Link from 'next/link'
import TopBar from '@/components/TopBar'
import { CalendarDays, HandHeart, ReceiptText, Trophy, UtensilsCrossed } from 'lucide-react'

const GANESHA_IMAGE='https://jrtolflejposlvzxoygm.supabase.co/storage/v1/object/sign/imagesforganesh/pngtree-ganesha-the-embodiment-of-prosperity-and-joy-png-image_15287837.png?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9iMDA1ZmE2Yy1kYWVjLTRhYjctOTc3My01YzY3NWI2N2I4ZmEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJpbWFnZXNmb3JnYW5lc2gvcG5ndHJlZS1nYW5lc2hhLXRoZS1lbWJvZGltZW50LW9mLXByb3NwZXJpdHktYW5kLWpveS1wbmctaW1hZ2VfMTUyODc4MzcucG5nIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc4NzU5NzkxMiwiZXhwIjoxOTQ1Mjc3OTEyfQ.lX7V3hH69ewDbyob-T0tXxI7HvC69uHndMW2iMSCo7U'

export default function Ganesh(){
 const cards=[
  [HandHeart,'Donations','Contribute to the festival fund and view confirmed donation amounts.','/ganesh/donations'],
  [Trophy,'Games','Explore games and enrol yourself or your family members.','/ganesh/games'],
  [ReceiptText,'Event expenses','View festival expenses and bills for complete transparency.','/ganesh/expenses'],
  [UtensilsCrossed,'Prasadam','Donate prasadam for a morning or evening on any day of the festival.','/ganesh/prasadam']
 ] as const
 return <><TopBar/><main className="wrap ganesh-home">
  <section className="card ganesh-hero">
   <img className="ganesh-hero-image" src={GANESHA_IMAGE} alt="Lord Ganesha"/>
   <div className="ganesh-kicker">Sampada Residency Celebrations</div>
   <h1 className="ganesh-title">Ganesh Chaturthi 2026</h1>
   <div className="ganesh-dates"><CalendarDays size={15} aria-hidden="true"/>14–20 September 2026</div>
  </section>
  <div className="ganesh-cards">{cards.map(([Icon,title,text,href])=><Link href={href} key={href} className="card ganesh-card" style={{textDecoration:'none',color:'inherit'}}><div className="ganesh-icon-badge"><Icon size={22} aria-hidden="true"/></div><div className="ganesh-card-copy"><h2>{title}</h2><p className="muted">{text}</p></div><span className="go">Open →</span></Link>)}</div>
  <div className="ganesh-runway" aria-hidden="true"><div className="ganesh-running-group"><span className="mushika-run">🐁</span><img src={GANESHA_IMAGE} alt="" className="ganesh-runner"/></div><div className="ganesh-runway-line"/></div>
 </main></>
}
