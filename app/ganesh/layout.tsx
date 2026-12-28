import './ganesh.css'
import { BottomNav } from '@/components/resident/Shell'

export const metadata = { title: 'Ganesh Chaturthi · Sampada Residency' }

export default function GaneshLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="ganesh-theme">
      <div className="app-glow" aria-hidden="true" />
      {children}
      <BottomNav />
    </div>
  )
}
