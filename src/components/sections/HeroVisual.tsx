// Static stand-in; Task 23 replaces it with the 3D lanyard.
export function HeroVisual({ name, roles, label }: { name: string; roles: string[]; label: string }) {
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('')
  return (
    <div
      role="img"
      aria-label={label}
      className="mx-auto w-64 rotate-3 rounded-card border border-border bg-card p-6 shadow-lg"
    >
      <div className="mx-auto mb-6 h-2 w-16 rounded-pill bg-muted" />
      <div className="flex aspect-square items-center justify-center rounded-card bg-secondary font-display text-hero italic text-gradient">
        {initials}
      </div>
      <p className="mt-6 font-display text-h2 italic leading-tight">{name}</p>
      <p className="mt-2 font-mono text-label uppercase text-muted-foreground">{roles.join(' / ')}</p>
    </div>
  )
}
