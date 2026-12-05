import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/lib/use-reduced-motion'

// Pointer in canvas pixels, eased toward the real pointer; with no pointer (touch, idle) it wanders on its own so the field never sits still.
// `waves` are recent clicks/taps as {x, y, t}, oldest first.
export type Pointer = { x: number; y: number; on: boolean; waves: { x: number; y: number; t: number }[]; accent: string }
export type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, fg: string, p: Pointer) => void

export const WAVE_MS = 1600

// `draw` must be a stable (module-level) function. Runs `draw` only while the canvas is on screen, the tab is visible and motion is allowed.
// Reduced motion paints a single static frame. Exposes state as data-running for tests.
export function useCanvasLoop(draw: Draw) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let w = 0
    let h = 0
    let raf = 0
    let last = 0
    let fg = ''
    let inView = false
    const p: Pointer = { x: 0, y: 0, on: false, waves: [], accent: '' }
    let tx = 0
    let ty = 0
    let seen = -1e9 // last real pointer activity
    const setRunning = (v: boolean) => canvas.setAttribute('data-running', String(v))
    const readColor = () => {
      const root = getComputedStyle(document.documentElement)
      fg = root.getPropertyValue('--foreground').trim()
      p.accent = root.getPropertyValue('--primary').trim()
    }
    const paint = (t: number) => {
      p.on = t - seen < 2500
      if (!p.on) {
        tx = w * (0.5 + 0.35 * Math.sin(t / 5200))
        ty = h * (0.5 + 0.3 * Math.sin(t / 3700 + 1))
      }
      p.x += (tx - p.x) * 0.12
      p.y += (ty - p.y) * 0.12
      while (p.waves.length && t - p.waves[0].t > WAVE_MS) p.waves.shift()
      draw(ctx, w, h, t, fg, p)
    }
    // canvas is pointer-events-none: listen on window, map into canvas space, ignore pointers outside it
    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      return x >= 0 && y >= 0 && x <= r.width && y <= r.height ? { x, y } : null
    }
    const move = (e: PointerEvent) => {
      if (!raf || e.pointerType !== 'mouse') return
      const q = local(e)
      if (!q) return
      tx = q.x
      ty = q.y
      seen = performance.now()
    }
    const down = (e: PointerEvent) => {
      const q = raf ? local(e) : null
      if (!q) return
      p.waves.push({ ...q, t: performance.now() })
      if (p.waves.length > 6) p.waves.shift()
    }
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick)
      if (t - last < 33) return // ~30 fps
      last = t
      paint(t)
    }
    const sync = () => {
      const run = !reduced && inView && !document.hidden
      cancelAnimationFrame(raf)
      raf = 0
      if (run) raf = requestAnimationFrame(tick)
      setRunning(run)
    }
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      if (!p.x) [p.x, p.y, tx, ty] = [w / 2, h / 2, w / 2, h / 2]
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      paint(0)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting
      sync()
    })
    io.observe(canvas)
    // Repaint a static frame when the theme class flips.
    const mo = new MutationObserver(() => {
      readColor()
      if (!raf) paint(0)
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    document.addEventListener('visibilitychange', sync)
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerdown', down, { passive: true })
    readColor()
    resize()
    sync()
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      document.removeEventListener('visibilitychange', sync)
      removeEventListener('pointermove', move)
      removeEventListener('pointerdown', down)
    }
  }, [reduced, draw])

  return ref
}
