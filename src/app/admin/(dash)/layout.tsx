import Link from 'next/link'
import { Suspense } from 'react'
import { signOut } from '../actions'
import { io } from 'next/cache'
import { requireAdmin } from '@/lib/auth'
import { createServerClient } from '@/lib/supabase/server'

const links = [
  ['/admin', 'Ringkasan'],
  ['/admin/profile', 'Profil'],
  ['/admin/projects', 'Project'],
  ['/admin/skills', 'Skills'],
  ['/admin/experiences', 'Pengalaman'],
  ['/admin/credentials', 'Sertifikat'],
  ['/admin/messages', 'Pesan'],
]

async function Shell({ children }: { children: React.ReactNode }) {
  await requireAdmin()
  await io() // supabase-js reads Date.now()
  const { count } = await (await createServerClient()).from('messages').select('*', { count: 'exact', head: true }).eq('is_read', false)
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <nav aria-label="Admin" className="flex flex-wrap items-center gap-2 border-b border-border bg-card p-4 md:w-56 md:flex-col md:items-stretch md:border-r md:border-b-0">
        {links.map(([href, label]) => (
          <Link key={href} href={href} className="rounded-input px-3 py-2 text-sm hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary">
            {label}
            {href === '/admin/messages' && !!count && (
              <span className="ml-2 rounded-pill bg-primary px-2 py-0.5 text-xs text-primary-foreground" aria-label={`${count} belum dibaca`}>
                {count}
              </span>
            )}
          </Link>
        ))}
        <form action={signOut}>
          <button type="submit" className="rounded-input px-3 py-2 text-sm text-muted-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary">
            Keluar
          </button>
        </form>
      </nav>
      <main className="flex-1 p-6">{children}</main>
    </div>
  )
}

export default function DashLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense>
      <Shell>{children}</Shell>
    </Suspense>
  )
}
