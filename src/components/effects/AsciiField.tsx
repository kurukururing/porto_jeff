'use client'

import { type Draw, useCanvasLoop, WAVE_MS } from './use-canvas-loop'

const CHARS = ' .:-=+*#'
const LENS = 180 // px radius of the pointer glow
const RING = 70 // px thickness of a click ripple

const draw: Draw = (ctx, w, h, t, fg, p) => {
  ctx.clearRect(0, 0, w, h)
  // bigger cells on small canvases keeps the glyph count (and cost) roughly constant
  const CELL = Math.max(14, Math.round(Math.sqrt((w * h) / 4000)))
  ctx.font = `${CELL}px "JetBrains Mono", monospace`
  ctx.textBaseline = 'top'
  const s = t / 1100
  const lens = p.on ? 1 : 0.55
  for (let y = 0; y < h; y += CELL) {
    for (let x = 0; x < w; x += CELL * 0.7) {
      const dx = x - p.x
      const dy = y - p.y
      const d = Math.sqrt(dx * dx + dy * dy)
      const near = Math.max(0, 1 - d / LENS) ** 2 * lens
      let ring = 0
      for (const wv of p.waves) {
        const age = (t - wv.t) / WAVE_MS
        const off = Math.abs(Math.hypot(x - wv.x, y - wv.y) - age * Math.max(w, h) * 0.6)
        ring = Math.max(ring, Math.max(0, 1 - off / RING) * (1 - age))
      }
      // the lens also bends the wave field around the pointer
      const bend = near * 2.2
      const base = (Math.sin(x / 90 + s + bend) + Math.sin(y / 60 - s * 0.8) + Math.sin((x + y) / 120 + s * 0.5) + 3) / 6
      const v = Math.min(1, base + near * 0.6 + ring * 0.8)
      const c = Math.floor(v * (CHARS.length - 1))
      if (!c) continue
      const hot = Math.max(near, ring)
      // alpha <= 1 under the 0.86 scrim = 14% max cover; the e2e contrast test checks that budget
      ctx.globalAlpha = Math.min(1, 0.2 + base * 0.25 + hot * 0.6)
      ctx.fillStyle = hot > 0.15 ? p.accent : fg
      ctx.fillText(CHARS[c], x, y)
    }
  }
  ctx.globalAlpha = 1
}

// Decorative. The scrim keeps text contrast >= 4.5:1 regardless of glyph density.
export function AsciiField() {
  const ref = useCanvasLoop(draw)
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <canvas ref={ref} data-testid="ascii-field" data-running="false" className="size-full" />
      <div data-testid="ascii-scrim" className="absolute inset-0 bg-background/86" />
    </div>
  )
}
