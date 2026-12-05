'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { useReducedMotion } from '@/lib/use-reduced-motion'

// Server HTML is always visible. After hydration, only elements still below the fold are hidden, then
// revealed on entry (styles: [data-reveal] in globals.css). `index` staggers siblings by 60 ms (max 5 steps).
export function Reveal({ children, index = 0, className, words }: { children: ReactNode; index?: number; className?: string; words?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el || reduced || el.getBoundingClientRect().top < innerHeight) return
    el.dataset.reveal = 'hidden'
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      el.dataset.reveal = 'shown'
      io.disconnect()
    })
    io.observe(el)
    return () => {
      io.disconnect()
      delete el.dataset.reveal
    }
  }, [reduced])
  return (
    <div ref={ref} data-words={words ? '' : undefined} className={className} style={{ transitionDelay: `${Math.min(index, 5) * 60}ms` }}>
      {children}
    </div>
  )
}
