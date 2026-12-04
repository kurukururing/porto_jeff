import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/lib/use-reduced-motion'

export type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, fg: string) => void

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
    let inView = false
    const setRunning = (v: boolean) => canvas.setAttribute('data-running', String(v))
    const paint = (t: number) => {
      const fg = getComputedStyle(document.documentElement).getPropertyValue('--foreground').trim()
      draw(ctx, w, h, t, fg)
    }
    const tick = (t: number) => {
      paint(t)
      raf = requestAnimationFrame(tick)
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
    const mo = new MutationObserver(() => !raf && paint(0))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    document.addEventListener('visibilitychange', sync)
    resize()
    sync()
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [reduced, draw])

  return ref
}
