import { ResidentProvider } from '@/components/resident/ResidentContext'
import ResidentShell from '@/components/resident/Shell'

export const metadata = { title: 'Statement · Sampada Residency' }

export default function ResidentLayout({ children }: { children: React.ReactNode }) {
  return (
    <ResidentProvider>
      <ResidentShell>{children}</ResidentShell>
    </ResidentProvider>
  )
}
