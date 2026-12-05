'use client'

import { Award, Briefcase, ExternalLink, FolderKanban, LayoutDashboard, LogOut, Mail, Menu, Sparkles, UserRound, X } from 'lucide-react'
import Link, { useLinkStatus } from 'next/link'
import { usePathname } from 'next/navigation'
import { Dialog as D } from 'radix-ui'
import { useCallback, useState } from 'react'
import { signOut } from '@/app/admin/actions'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { useCloseAtMd } from '@/lib/use-close-at-md'

const LINKS = [
  { href: '/admin', label: 'Ringkasan', icon: LayoutDashboard },
  { href: '/admin/projects', label: 'Project', icon: FolderKanban },
  { href: '/admin/skills', label: 'Skills', icon: Sparkles },
  { href: '/admin/experiences', label: 'Pengalaman', icon: Briefcase },
  { href: '/admin/credentials', label: 'Sertifikat', icon: Award },
  { href: '/admin/messages', label: 'Pesan', icon: Mail },
  { href: '/admin/profile', label: 'Profil', icon: UserRound },
]

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

function Wordmark() {
  return (
    <Link href="/admin" className={`flex items-baseline gap-2 rounded-input ${focus}`}>
      <span className="font-display text-3xl italic leading-none">GFJ</span>
      <span className="font-mono text-label uppercase text-muted-foreground">Admin</span>
    </Link>
  )
}

// instant click feedback while the route is still loading (before aria-current moves)
function PendingMark() {
  const { pending } = useLinkStatus()
  return pending ? <span aria-hidden data-pending className="absolute inset-y-2 left-0 w-0.5 animate-pulse rounded-full bg-primary motion-reduce:animate-none" /> : null
}

function Nav({ unread, onNavigate }: { unread: number; onNavigate?: () => void }) {
  const path = usePathname()
  return (
    <nav aria-label="Admin" className="flex flex-col gap-1">
      <p className="px-3 pb-2 font-mono text-label uppercase text-muted-foreground">Menu</p>
      {LINKS.map(({ href, label, icon: Icon }) => {
        const active = href === '/admin' ? path === href : path.startsWith(href)
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={`group relative flex h-11 items-center gap-3 rounded-input px-3 text-sm transition-colors duration-150 ease-brand ${focus} ${
              active ? 'bg-primary/10 font-medium text-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            {active && <span aria-hidden className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-primary" />}
            <PendingMark />
            <Icon className={`size-4 ${active ? 'text-brand-text' : ''}`} aria-hidden />
            {label}
            {href === '/admin/messages' && unread > 0 && (
              <span className="ml-auto rounded-pill bg-primary px-2 py-0.5 font-mono text-xs text-primary-foreground" aria-label={`${unread} belum dibaca`}>
                {unread}
              </span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}

function Footer({ email }: { email: string }) {
  return (
    <div className="grid grid-cols-1 gap-3 border-t border-border pt-4">
      <a href="/id" target="_blank" rel="noreferrer" className={`flex h-11 items-center gap-3 rounded-input px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground ${focus}`}>
        <ExternalLink className="size-4" aria-hidden />
        Lihat situs
        <span className="sr-only">(tab baru)</span>
      </a>
      <div className="flex items-center gap-3 rounded-input border border-border bg-background/60 p-2 pl-3">
        <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-pill bg-primary/15 font-display text-lg italic text-brand-text">
          {email.charAt(0).toUpperCase()}
        </span>
        <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground" title={email}>
          {email}
        </p>
        <ThemeToggle />
      </div>
      <form action={signOut}>
        <button type="submit" className={`flex h-11 w-full cursor-pointer items-center gap-3 rounded-input px-3 text-sm text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive ${focus}`}>
          <LogOut className="size-4" aria-hidden />
          Keluar
        </button>
      </form>
    </div>
  )
}

export function AdminShell({ unread, email, children }: { unread: number; email: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  // any route change closes the drawer (wordmark link, browser back/forward), not only the nav links' onClick
  const path = usePathname()
  const [shownPath, setShownPath] = useState(path)
  if (path !== shownPath) {
    setShownPath(path)
    setOpen(false)
  }
  useCloseAtMd(useCallback(() => setOpen(false), []))
  return (
    <div className="relative isolate min-h-screen md:grid md:grid-cols-[17rem_1fr]">
      <div aria-hidden className="admin-grid pointer-events-none fixed inset-0 -z-10 opacity-50" />

      {/* desktop sidebar */}
      <aside className="admin-glass sticky top-0 hidden h-dvh flex-col gap-8 overflow-y-auto overscroll-contain border-y-0 border-l-0 p-5 md:flex">
        <Wordmark />
        <div className="flex-1">
          <Nav unread={unread} />
        </div>
        <Footer email={email} />
      </aside>

      {/* mobile top bar + drawer */}
      <div className="admin-glass sticky top-0 z-40 flex h-16 items-center justify-between border-x-0 border-t-0 px-4 md:hidden">
        <D.Root open={open} onOpenChange={setOpen}>
          <D.Trigger className={`inline-flex size-11 cursor-pointer items-center justify-center rounded-pill hover:bg-muted ${focus}`} aria-label="Buka menu">
            <Menu className="size-5" aria-hidden />
            {unread > 0 && <span aria-hidden className="absolute ml-5 -mt-5 size-2 rounded-full bg-primary" />}
          </D.Trigger>
          <D.Portal>
            <D.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
            <D.Content className="fixed inset-y-0 left-0 z-50 flex w-[min(20rem,85vw)] flex-col gap-8 overflow-y-auto border-r border-border bg-card p-5 data-[state=open]:animate-in data-[state=open]:slide-in-from-left data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left motion-reduce:animate-none">
              <div className="flex items-center justify-between">
                <Wordmark />
                <D.Close className={`inline-flex size-11 cursor-pointer items-center justify-center rounded-pill hover:bg-muted ${focus}`} aria-label="Tutup menu">
                  <X className="size-5" aria-hidden />
                </D.Close>
              </div>
              <D.Title className="sr-only">Navigasi admin</D.Title>
              <D.Description className="sr-only">Pindah halaman admin</D.Description>
              <div className="flex-1">
                <Nav unread={unread} onNavigate={() => setOpen(false)} />
              </div>
              <Footer email={email} />
            </D.Content>
          </D.Portal>
        </D.Root>
        <Wordmark />
        <form action={signOut}>
          <button type="submit" aria-label="Keluar" className={`inline-flex size-11 cursor-pointer items-center justify-center rounded-pill text-muted-foreground hover:bg-muted hover:text-foreground ${focus}`}>
            <LogOut className="size-5" aria-hidden />
          </button>
        </form>
      </div>

      <main id="main" className="min-w-0 px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
        <div className="mx-auto grid max-w-6xl gap-8">{children}</div>
      </main>
    </div>
  )
}
