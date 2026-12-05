import type { ReactNode } from 'react'

// Pointer-follow radial highlight: [data-spot] is fed --mx/--my by PointerEffects; lift + glow are CSS, off under reduced motion.
export function GlowCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      data-spot
      className={`group/glow relative overflow-hidden rounded-card border border-border bg-card transition-[transform,border-color] duration-300 ease-brand focus-within:border-primary hover:border-primary motion-safe:focus-within:-translate-y-1 motion-safe:hover:-translate-y-1 ${className}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-focus-within/glow:opacity-100 group-hover/glow:opacity-100 motion-reduce:hidden"
        style={{ background: 'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), color-mix(in oklab, var(--primary) 18%, transparent), transparent 70%)' }}
      />
      <div className="relative flex h-full flex-col">{children}</div>
    </div>
  )
}
