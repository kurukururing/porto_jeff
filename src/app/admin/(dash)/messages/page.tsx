import { io } from 'next/cache'
import { ConfirmDelete } from '@/components/admin/ConfirmDelete'
import { MarkReadButton } from '@/components/admin/MarkReadButton'
import { createServerClient } from '@/lib/supabase/server'
import { deleteMessage, markMessageRead } from './actions'

// Admin data is per-request (session cookies): no shareable shell, so allow a blocking route.
export const instant = false

const fmt = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })

export default async function MessagesPage() {
  await io() // supabase-js reads Date.now(); keep it out of prerender
  const { data, error } = await (await createServerClient()).from('messages').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return (
    <div className="grid gap-6">
      <h1 className="font-display text-h2 italic">Pesan</h1>
      {data.length === 0 ? (
        <p className="text-muted-foreground">Belum ada pesan</p>
      ) : (
        <ul className="grid gap-4">
          {data.map((m) => (
            <li key={m.id}>
              <article aria-label={`Pesan dari ${m.name}`} className="grid gap-3 rounded-card border border-border bg-card p-4">
                <header className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <h2 className="font-medium">{m.name}</h2>
                  <a href={`mailto:${encodeURIComponent(m.email)}`} className="text-sm text-brand-text underline focus-visible:outline-2 focus-visible:outline-primary">
                    {m.email}
                  </a>
                  <time dateTime={m.created_at} className="text-sm text-muted-foreground">
                    {fmt.format(new Date(m.created_at))}
                  </time>
                  {!m.is_read && <span className="rounded-pill bg-primary px-2 py-0.5 text-xs text-primary-foreground">Baru</span>}
                  {!m.email_sent && <span className="rounded-pill bg-warning/15 px-2 py-0.5 text-xs text-warning">Email gagal terkirim</span>}
                </header>
                <p className="whitespace-pre-wrap break-words">{m.body}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <MarkReadButton read={m.is_read} action={markMessageRead.bind(null, m.id)} />
                  <ConfirmDelete title={`pesan dari ${m.name}`} noun="pesan" detail="" action={deleteMessage.bind(null, m.id)} />
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
