import Link from 'next/link'
import './globals.css'

// Only reached for paths outside any locale that the proxy skips (e.g. /x.txt); bilingual since no locale is known.
export default function GlobalNotFound() {
  return (
    <html lang="id" className="dark">
      <body className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background text-foreground">
        <h1 className="font-display text-h2 italic">404</h1>
        <Link href="/id" className="underline">Kembali ke beranda / Back to home</Link>
      </body>
    </html>
  )
}
