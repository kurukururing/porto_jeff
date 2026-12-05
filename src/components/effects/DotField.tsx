'use client'

import { type Draw, useCanvasLoop, WAVE_MS } from './use-canvas-loop'

const GAP = 28 // px between dots
const REACH = 160 // px radius the pointer affects
const PUSH = 14 // px max repel at the pointer

// Page-wide dot grid: breathes on a slow wave, drifts with scroll, parts and lights up around the pointer, ripples on click.
const draw: Draw = (ctx, w, h, t, fg, p) => {
  ctx.clearRect(0, 0, w, h)
  const s = t / 1400
  const shift = (scrollY * 0.3) % GAP // slower than the content: parallax depth
  const reach = p.on ? 1 : 0.5
  const span = Math.max(w, h) * 0.7
  for (let gy = -GAP; gy < h + GAP; gy += GAP) {
    const y0 = gy - shift
    for (let gx = GAP / 2; gx < w; gx += GAP) {
      const wave = (Math.sin(gx / 140 + s) + Math.sin(y0 / 110 - s * 0.7) + Math.sin((gx - y0 + scrollY) / 200 + s * 0.4)) / 3
      let x = gx
      let y = y0 + wave * 3
      const dx = x - p.x
      const dy = y - p.y
      const d = Math.hypot(dx, dy) || 1
      const near = Math.max(0, 1 - d / REACH) ** 2 * reach
      x += (dx / d) * near * PUSH
      y += (dy / d) * near * PUSH
      let ring = 0
      for (const wv of p.waves) {
        const age = (t - wv.t) / WAVE_MS
        const off = Math.abs(Math.hypot(gx - wv.x, y0 - wv.y) - age * span)
        ring = Math.max(ring, Math.max(0, 1 - off / 60) * (1 - age))
      }
      const hot = Math.max(near, ring)
      const size = 1.4 + (wave + 1) * 0.5 + hot * 2
      // sparse and faint at rest; only the hot spot under the pointer gets bright
      ctx.globalAlpha = 0.12 + (wave + 1) * 0.06 + hot * 0.45
      ctx.fillStyle = hot > 0.12 ? p.accent : fg
      ctx.fillRect(x - size / 2, y - size / 2, size, size)
    }
  }
  ctx.globalAlpha = 1
}

export function DotField() {
  const ref = useCanvasLoop(draw)
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <canvas ref={ref} data-testid="dot-field" data-running="false" className="size-full" />
    </div>
  )
}
