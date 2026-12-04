'use client'

import type { ReactNode } from 'react'
import { useReducedMotion } from '@/lib/use-reduced-motion'

// Pointer-follow radial highlight via --mx/--my; lift + glow are CSS (hover / focus-within), off under reduced motion.
export function GlowCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion()
  return (
    <div
      onPointerMove={(e) => {
        if (reduced || e.pointerType === 'touch') return
        const r = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
      }}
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
