'use client'

import { useEffect } from 'react'

const MAX = 6 // deg for [data-tilt], px for [data-magnetic]
const SELECTORS = ['[data-spot]', '[data-tilt]', '[data-magnetic]']
const VARS = ['--mx', '--my', '--rx', '--ry', '--tx', '--ty']

// One delegated, passive, rAF-throttled pointermove listener feeds CSS variables to [data-spot|tilt|magnetic]
// elements (styles in globals.css). Attached only for a fine hovering pointer without reduced motion.
function attach() {
  let raf = 0
  let ev: PointerEvent | null = null
  // rect cached on entry: re-reading it from the already-tilted element made the edges flicker
  let active = new Map<HTMLElement, DOMRect | undefined>()
  const clear = (el: HTMLElement) => VARS.forEach((v) => el.style.removeProperty(v))
  const frame = () => {
    raf = 0
    const hit = new Map<HTMLElement, DOMRect | undefined>()
    if (ev) for (const s of SELECTORS) { const el = (ev.target as Element).closest<HTMLElement>(s); if (el) hit.set(el, active.get(el)) }
    for (const el of active.keys()) if (!hit.has(el)) clear(el)
    active = hit
    for (const [el, cached] of hit) {
      const r = cached ?? el.getBoundingClientRect()
      hit.set(el, r)
      const x = ev!.clientX - r.left
      const y = ev!.clientY - r.top
      const nx = x / r.width - 0.5
      const ny = y / r.height - 0.5
      el.style.setProperty('--mx', `${x}px`)
      el.style.setProperty('--my', `${y}px`)
      if ('tilt' in el.dataset) {
        el.style.setProperty('--rx', `${-ny * 2 * MAX}deg`)
        el.style.setProperty('--ry', `${nx * 2 * MAX}deg`)
      }
      if ('magnetic' in el.dataset) {
        el.style.setProperty('--tx', `${nx * 2 * MAX}px`)
        el.style.setProperty('--ty', `${ny * 2 * MAX}px`)
      }
    }
  }
  const move = (e: PointerEvent) => {
    ev = e
    raf ||= requestAnimationFrame(frame)
  }
  const leave = () => {
    ev = null
    raf ||= requestAnimationFrame(frame)
  }
  const forget = () => active.forEach((_, el) => active.set(el, undefined))
  const root = document.documentElement
  document.addEventListener('pointermove', move, { passive: true })
  root.addEventListener('pointerleave', leave)
  addEventListener('scroll', forget, { passive: true })
  addEventListener('resize', forget)
  return () => {
    document.removeEventListener('pointermove', move)
    root.removeEventListener('pointerleave', leave)
    removeEventListener('scroll', forget)
    removeEventListener('resize', forget)
    cancelAnimationFrame(raf)
    active.forEach((_, el) => clear(el))
  }
}

export function PointerEffects() {
  useEffect(() => {
    const mq = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let off = mq.matches ? attach() : undefined
    const sync = () => {
      off?.()
      off = mq.matches ? attach() : undefined
    }
    mq.addEventListener('change', sync)
    return () => {
      mq.removeEventListener('change', sync)
      off?.()
    }
  }, [])
  return null
}
