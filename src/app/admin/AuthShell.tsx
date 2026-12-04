import { StatusDot } from '@/components/common/StatusDot'
import { ThemeToggle } from '@/components/layout/ThemeToggle'

/** Split auth layout: brand panel (lg+) beside a glass card; mobile keeps a compact wordmark above the card. */
export function AuthShell({ label, title, description, children, footer }: { label: string; title: string; description: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="relative isolate grid min-h-screen overflow-clip lg:grid-cols-[1.1fr_1fr]">
      <div aria-hidden className="admin-grid pointer-events-none absolute inset-0 -z-10" />
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      <aside aria-hidden className="relative hidden flex-col justify-between overflow-clip border-r border-border p-12 lg:flex">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
        <p className="flex items-center gap-3 font-mono text-label uppercase text-muted-foreground">
          <StatusDot /> Ruang kerja portofolio
        </p>
        <div>
          <p className="font-display text-[clamp(6rem,14vw,12rem)] leading-[0.85] italic">
            <span className="text-gradient">GFJ</span>
          </p>
          <p className="mt-6 max-w-sm font-display text-3xl leading-tight italic text-muted-foreground">Kelola karya, cerita, dan pesan dari satu tempat.</p>
        </div>
        <p className="font-mono text-label uppercase text-muted-foreground">Gregorius Frederick Jefferson · Admin</p>
      </aside>

      <main className="flex flex-col items-center justify-center px-4 py-16 sm:px-8">
        <div className="w-full max-w-md">
          <p aria-hidden className="mb-8 text-center font-display text-6xl italic lg:hidden">
            <span className="text-gradient">GFJ</span>
          </p>
          <div className="admin-glass admin-rise rounded-card p-6 shadow-2xl shadow-black/10 sm:p-8">
            <p className="font-mono text-label uppercase text-brand-text">{label}</p>
            <h1 className="mt-2 font-display text-5xl italic">{title}</h1>
            <p className="mt-2 mb-8 text-sm text-muted-foreground">{description}</p>
            {children}
          </div>
          {footer && <div className="mt-6 text-center text-sm">{footer}</div>}
        </div>
      </main>
    </div>
  )
}
