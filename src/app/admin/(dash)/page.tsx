import { ArrowUpRight, Award, Briefcase, FileCheck2, FilePen, Inbox, Mail, Plus, Sparkles, UserRound } from 'lucide-react'
import { io } from 'next/cache'
import Link from 'next/link'
import { EmptyState, PageHeader, Panel, StatusBadge } from '@/components/admin/ui'
import { GlowCard } from '@/components/effects/GlowCard'
import { Button } from '@/components/ui/button'
import { createServerClient } from '@/lib/supabase/server'

export const instant = false

const day = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })
const when = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

export default async function AdminHome() {
  await io() // supabase-js reads Date.now(); keep it out of prerender
  const db = await createServerClient()
  const count = (q: PromiseLike<{ count: number | null }>) => q.then((r) => r.count ?? 0)
  const head = { count: 'exact', head: true } as const
  const [published, draft, skills, experiences, credentials, unread, recent] = await Promise.all([
    count(db.from('projects').select('*', head).eq('status', 'published')),
    count(db.from('projects').select('*', head).eq('status', 'draft')),
    count(db.from('skills').select('*', head)),
    count(db.from('experiences').select('*', head)),
    count(db.from('credentials').select('*', head)),
    count(db.from('messages').select('*', head).eq('is_read', false)),
    db.from('messages').select('id, name, body, created_at, is_read').order('created_at', { ascending: false }).limit(4),
  ])
  if (recent.error) throw recent.error
  const stats = [
    { label: 'Pesan belum dibaca', n: unread, href: '/admin/messages', icon: Mail, accent: unread > 0 },
    { label: 'Project published', n: published, href: '/admin/projects', icon: FileCheck2 },
    { label: 'Project draft', n: draft, href: '/admin/projects', icon: FilePen },
    { label: 'Skills', n: skills, href: '/admin/skills', icon: Sparkles },
    { label: 'Pengalaman', n: experiences, href: '/admin/experiences', icon: Briefcase },
    { label: 'Sertifikat', n: credentials, href: '/admin/credentials', icon: Award },
  ]
  const actions = [
    { href: '/admin/projects/new', label: 'Tambah project', hint: 'Mulai dari draft', icon: Plus },
    { href: '/admin/profile', label: 'Perbarui profil', hint: 'Bio, kontak, CV', icon: UserRound },
    { href: '/admin/messages', label: 'Buka kotak masuk', hint: `${unread} menunggu`, icon: Inbox },
  ]
  return (
    <>
      <PageHeader label={`Dasbor · ${day.format(new Date())}`} title="Ringkasan" description="Kondisi konten portofolio dan pesan yang masuk, sekilas.">
        <Button asChild>
          <Link href="/admin/projects/new">
            <Plus aria-hidden /> Tambah project
          </Link>
        </Button>
      </PageHeader>

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-4">
        {stats.map(({ label, n, href, icon: Icon, accent }, i) => (
          <li key={label} className="admin-rise" style={{ '--i': i } as React.CSSProperties}>
            <GlowCard className="h-full">
              <Link href={href} className={`flex h-full flex-col gap-6 rounded-card p-4 sm:p-5 ${focus}`}>
                <span className="flex items-center justify-between">
                  <span className={`grid size-9 place-items-center rounded-pill border ${accent ? 'border-primary/40 bg-primary/15 text-brand-text' : 'border-border bg-background text-muted-foreground'}`}>
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <ArrowUpRight className="size-4 text-muted-foreground" aria-hidden />
                </span>
                <span className="grid gap-1">
                  <span className="font-display text-5xl leading-none tabular-nums">{n}</span>
                  <span className="text-xs text-muted-foreground sm:text-sm">{label}</span>
                </span>
              </Link>
            </GlowCard>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Panel title="Pesan terbaru" label="Kotak masuk">
          {recent.data.length === 0 ? (
            <EmptyState icon={Inbox} title="Belum ada pesan">
              Pesan dari formulir kontak akan muncul di sini.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-border">
              {recent.data.map((m) => (
                <li key={m.id}>
                  <Link href="/admin/messages" className={`flex gap-4 px-5 py-4 transition-colors hover:bg-muted/50 sm:px-6 ${focus}`}>
                    <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-pill border border-border bg-background font-display text-lg italic">
                      {m.name.charAt(0).toUpperCase()}
                    </span>
                    <span className="grid min-w-0 flex-1 gap-0.5">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium">{m.name}</span>
                        {!m.is_read && <StatusBadge tone="primary">Baru</StatusBadge>}
                      </span>
                      <span className="truncate text-sm text-muted-foreground">{m.body}</span>
                      <time dateTime={m.created_at} className="font-mono text-[0.6875rem] uppercase tracking-wider text-muted-foreground">
                        {when.format(new Date(m.created_at))}
                      </time>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Aksi cepat" label="Pintasan">
          <ul className="grid gap-2 p-4 sm:p-5">
            {actions.map(({ href, label, hint, icon: Icon }) => (
              <li key={href}>
                <Link href={href} className={`group flex items-center gap-3 rounded-input border border-border bg-background/60 p-3 transition-colors duration-150 ease-brand hover:border-primary/50 ${focus}`}>
                  <span className="grid size-9 place-items-center rounded-pill bg-primary/10 text-brand-text">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="grid flex-1">
                    <span className="text-sm font-medium">{label}</span>
                    <span className="text-xs text-muted-foreground">{hint}</span>
                  </span>
                  <ArrowUpRight className="size-4 text-muted-foreground transition-transform duration-150 ease-brand group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </li>
            ))}
            <li>
              <a href="/id" target="_blank" rel="noreferrer" className={`group flex items-center gap-3 rounded-input border border-dashed border-border p-3 text-sm text-muted-foreground transition-colors hover:text-foreground ${focus}`}>
                <ArrowUpRight className="size-4" aria-hidden /> Lihat situs publik
                <span className="sr-only">(tab baru)</span>
              </a>
            </li>
          </ul>
        </Panel>
      </div>
    </>
  )
}
