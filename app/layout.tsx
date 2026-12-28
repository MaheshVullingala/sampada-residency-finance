import './globals.css'
import type { Metadata, Viewport } from 'next'
import GlobalLoading from '@/components/GlobalLoading'

export const metadata: Metadata = {
  title: 'Sampada Residency · Finances',
  description: 'Transparent finances for Sampada Residency, Bengaluru',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0B0F14',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap"
        />
      </head>
      <body>
        <GlobalLoading />
        {children}
      </body>
    </html>
  )
}
