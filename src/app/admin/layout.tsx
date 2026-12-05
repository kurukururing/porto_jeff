import type { Metadata } from 'next'
import { PointerEffects } from '@/components/effects/PointerEffects'
import { Providers } from '@/components/providers'
import { fontVars } from '../fonts'
import '../globals.css'

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } }

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning className={`${fontVars} h-full antialiased`}>
      <body className="admin min-h-full bg-background text-foreground">
        <Providers>{children}</Providers>
        <PointerEffects />
      </body>
    </html>
  )
}
