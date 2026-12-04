import { io } from 'next/cache'
import Link from 'next/link'
import { createServerClient } from '@/lib/supabase/server'

export const instant = false

export default async function AdminHome() {
  await io() // supabase-js reads Date.now(); keep it out of prerender
  const db = await createServerClient()
  const count = (q: PromiseLike<{ count: number | null }>) => q.then((r) => r.count ?? 0)
  const [published, draft, unread] = await Promise.all([
    count(db.from('projects').select('*', { count: 'exact', head: true }).eq('status', 'published')),
    count(db.from('projects').select('*', { count: 'exact', head: true }).eq('status', 'draft')),
    count(db.from('messages').select('*', { count: 'exact', head: true }).eq('is_read', false)),
  ])
  const stats = [
    ['Project published', published],
    ['Project draft', draft],
    ['Pesan belum dibaca', unread],
  ] as const
  const link = 'rounded-input border border-border px-3 py-2 text-sm hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary'
  return (
    <div className="grid gap-6">
      <h1 className="font-display text-h2 italic">Ringkasan</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(([label, n]) => (
          <div key={label} className="rounded-card border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="font-display text-h2">{n}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href="/admin/projects/new" className={link}>
          Tambah project
        </Link>
        <a href="/id" target="_blank" rel="noreferrer" className={link}>
          Lihat situs ↗
        </a>
      </div>
    </div>
  )
}
