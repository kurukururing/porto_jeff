import { Inbox, Reply } from 'lucide-react'
import { io } from 'next/cache'
import { ConfirmDelete } from '@/components/admin/ConfirmDelete'
import { MarkReadButton } from '@/components/admin/MarkReadButton'
import { EmptyState, PageHeader, Panel, StatusBadge } from '@/components/admin/ui'
import { Button } from '@/components/ui/button'
import { createServerClient } from '@/lib/supabase/server'
import { deleteMessage, markMessageRead } from './actions'

// Admin data is per-request (session cookies): no shareable shell, so allow a blocking route.
export const instant = false

const fmt = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })

export default async function MessagesPage() {
  await io() // supabase-js reads Date.now(); keep it out of prerender
  const { data, error } = await (await createServerClient()).from('messages').select('*').order('created_at', { ascending: false })
  if (error) throw error
  const unread = data.filter((m) => !m.is_read).length
  return (
    <>
      <PageHeader label="Kotak masuk · Kontak" title="Pesan" description={`${data.length} pesan · ${unread} belum dibaca. Terbaru di atas.`} />
      {data.length === 0 ? (
        <Panel>
          <EmptyState icon={Inbox} title="Belum ada pesan">
            Pesan dari formulir kontak di situs akan muncul di sini, lengkap dengan status email notifikasinya.
          </EmptyState>
        </Panel>
      ) : (
        <ul className="grid gap-3">
          {data.map((m, i) => (
            <li key={m.id} className="admin-rise" style={{ '--i': Math.min(i, 8) } as React.CSSProperties}>
              <article
                aria-label={`Pesan dari ${m.name}`}
                className={`relative grid gap-4 overflow-hidden rounded-card border bg-card p-5 sm:p-6 ${m.is_read ? 'border-border' : 'border-primary/40'}`}
              >
                {!m.is_read && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-primary" />}
                <header className="flex flex-wrap items-start gap-x-4 gap-y-2">
                  <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-pill border border-border bg-background font-display text-xl italic">
                    {m.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="grid min-w-0 flex-1 gap-0.5">
                    <h2 className="font-medium">{m.name}</h2>
                    <a href={`mailto:${encodeURIComponent(m.email)}`} className="w-fit text-sm break-all text-brand-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                      {m.email}
                    </a>
                  </div>
                  <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
                    {!m.is_read && <StatusBadge tone="primary">Baru</StatusBadge>}
                    {!m.email_sent && <StatusBadge tone="warning">Email gagal terkirim</StatusBadge>}
                    <time dateTime={m.created_at} className="font-mono text-xs text-muted-foreground">
                      {fmt.format(new Date(m.created_at))}
                    </time>
                  </div>
                </header>
                <p className={`whitespace-pre-wrap break-words sm:pl-14 ${m.is_read ? 'text-muted-foreground' : ''}`}>{m.body}</p>
                <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4 sm:pl-14">
                  <Button asChild variant="outline" size="sm">
                    <a href={`mailto:${encodeURIComponent(m.email)}`}>
                      <Reply aria-hidden /> Balas
                    </a>
                  </Button>
                  <MarkReadButton read={m.is_read} action={markMessageRead.bind(null, m.id)} />
                  <span className="ml-auto">
                    <ConfirmDelete title={`pesan dari ${m.name}`} noun="pesan" detail="" action={deleteMessage.bind(null, m.id)} />
                  </span>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
