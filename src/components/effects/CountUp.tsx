'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/lib/use-reduced-motion'

const DURATION = 1000
// Non-numeric values match nothing and render as-is. The opacity-0 final text reserves width and is what screen readers read.
const PARTS = /^(\D*)(\d+)(\D*)$/

export function CountUp({ value }: { value: string }) {
  const visual = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    const el = visual.current
    const m = PARTS.exec(value)
    if (!el || !m || reduced) return
    const [, pre, num, post] = m
    const end = Number(num)
    let raf = 0
    el.textContent = `${pre}0${post}`
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const tick = (now: number) => {
        const p = Math.min((now - t0) / DURATION, 1)
        el.textContent = `${pre}${Math.round(end * (1 - (1 - p) ** 3))}${post}`
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      el.textContent = value
    }
  }, [value, reduced])
  return (
    <span className="relative inline-block tabular-nums">
      <span data-count-final className="opacity-0">
        {value}
      </span>
      <span data-count-visual aria-hidden ref={visual} className="absolute inset-0">
        {value}
      </span>
    </span>
  )
}
