'use client'

import { ThemeProvider } from 'next-themes'

// next-themes renders its no-flash <script> from a client component; React 19.3 warns when that runs on
// the client (it never executes there anyway). The server render keeps the executable script; on the
// client a data-block type silences the warning (hydration keeps the server DOM attributes).
const scriptProps = typeof window === 'undefined' ? undefined : { type: 'application/json' }

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange scriptProps={scriptProps}>
      {children}
    </ThemeProvider>
  )
}
