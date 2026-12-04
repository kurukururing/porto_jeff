'use client'

import { useEffect, useState } from 'react'
import { useReducedMotion } from '@/lib/use-reduced-motion'

// Full list is real text for screen readers/crawlers; the rotating word is visual only.
export function RoleRotator({ roles }: { roles: string[] }) {
  const reduced = useReducedMotion()
  const [i, setI] = useState(0)
  useEffect(() => {
    if (reduced || roles.length < 2) return
    const id = setInterval(() => setI((n) => (n + 1) % roles.length), 2500)
    return () => clearInterval(id)
  }, [reduced, roles.length])
  if (roles.length === 0) return null
  return (
    <p aria-live="off" className="mt-4 font-mono text-label uppercase text-brand-text">
      <span className="sr-only">{roles.join(', ')}</span>
      {/* grid stacks all roles so the box keeps the widest/tallest size: no layout shift */}
      <span aria-hidden className="inline-grid">
        {roles.map((r, n) => (
          <span key={`${n}-${r}`} className={`col-start-1 row-start-1 transition-opacity duration-300 ${n === (reduced ? 0 : i) ? 'opacity-100' : 'opacity-0'}`}>
            {r}
          </span>
        ))}
      </span>
    </p>
  )
}
