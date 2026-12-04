import type { LucideIcon } from 'lucide-react'

/** Editorial page header: mono eyebrow, serif italic title, optional description and actions. */
export function PageHeader({ label, title, description, children }: { label: string; title: string; description?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="admin-rise flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="font-mono text-label uppercase text-brand-text">{label}</p>
        <h1 className="mt-2 font-display text-h2 italic">{title}</h1>
        {description && <p className="mt-2 max-w-prose text-sm text-muted-foreground">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  )
}

/** Card surface for tables and form sections. */
export function Panel({ title, label, description, children, className = '' }: { title?: string; label?: string; description?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`admin-rise overflow-hidden rounded-card border border-border bg-card ${className}`}>
      {title && (
        <div className="flex flex-col gap-1 border-b border-border px-5 py-4 sm:px-6">
          {label && <p className="font-mono text-label uppercase text-muted-foreground">{label}</p>}
          <h2 className="font-heading text-2xl italic">{title}</h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
      )}
      {children}
    </section>
  )
}

export function EmptyState({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-pill border border-border bg-background text-brand-text">
        <Icon className="size-5" aria-hidden />
      </span>
      <p className="font-heading text-2xl italic">{title}</p>
      {children && <div className="max-w-sm text-sm text-muted-foreground">{children}</div>}
    </div>
  )
}

const TONES = {
  success: 'border-success/30 bg-success/10 text-[color-mix(in_oklab,var(--success),var(--foreground)_35%)]',
  warning: 'border-warning/35 bg-warning/10 text-[color-mix(in_oklab,var(--warning),var(--foreground)_40%)]',
  primary: 'border-primary/30 bg-primary/10 text-brand-text',
  muted: 'border-border bg-muted text-muted-foreground',
} as const

/** Status pill with a coloured dot; tone carries meaning, text always states it too. */
export function StatusBadge({ tone, children }: { tone: keyof typeof TONES; children: React.ReactNode }) {
  return (
    <span className={`inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-pill border px-2.5 text-xs font-medium ${TONES[tone]}`}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  )
}
