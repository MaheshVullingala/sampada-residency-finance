import AdminTopBar from '@/components/admin/AdminTopBar'
import { isAdmin } from '@/lib/auth'

export const metadata = { title: 'Treasurer · Sampada Residency' }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const ok = await isAdmin()
  return (
    <div className="app">
      <div className="app-glow" aria-hidden="true" />
      {ok && <AdminTopBar />}
      {children}
    </div>
  )
}
