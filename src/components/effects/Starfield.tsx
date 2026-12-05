'use client'

import { type Draw, useCanvasLoop, WAVE_MS } from './use-canvas-loop'

// Fixed seeds so the field is stable across resizes and frames.
const STARS = Array.from({ length: 120 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1
  return { x: r(1), y: r(2), z: 0.3 + r(3) * 0.7, p: r(4) * 6.28 }
})
const LINK = 150 // px: stars this close to the pointer get a constellation line

const draw: Draw = (ctx, w, h, t, fg, p) => {
  ctx.clearRect(0, 0, w, h)
  // deeper stars drift less with the pointer: cheap parallax
  const px = (p.x / w - 0.5) * 40
  const py = (p.y / h - 0.5) * 40
  ctx.lineWidth = 1
  for (const s of STARS.slice(0, Math.min(STARS.length, Math.floor((w * h) / 8000)))) {
    let x = s.x * w - px * s.z
    let y = (((s.y * h + (t / 40) * s.z * 0.2) % h) + h) % h - py * s.z
    for (const wv of p.waves) {
      const age = (t - wv.t) / WAVE_MS
      const dx = x - wv.x
      const dy = y - wv.y
      const d = Math.hypot(dx, dy) || 1
      const push = Math.max(0, 1 - Math.abs(d - age * Math.max(w, h) * 0.6) / 80) * (1 - age) * 24
      x += (dx / d) * push
      y += (dy / d) * push
    }
    const d = Math.hypot(x - p.x, y - p.y)
    const near = p.on ? Math.max(0, 1 - d / LINK) : 0
    if (near) {
      ctx.strokeStyle = p.accent
      ctx.globalAlpha = near * 0.6
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(p.x, p.y)
      ctx.stroke()
    }
    ctx.fillStyle = near ? p.accent : fg
    ctx.globalAlpha = Math.min(1, 0.2 + 0.5 * s.z * (0.6 + 0.4 * Math.sin(t / 900 + s.p)) + near * 0.5)
    const size = s.z * 2 + near * 2
    ctx.fillRect(x, y, size, size)
  }
  ctx.globalAlpha = 1
}

export function Starfield() {
  const ref = useCanvasLoop(draw)
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <canvas ref={ref} data-testid="starfield" data-running="false" className="size-full" />
      <div className="absolute inset-0 bg-background/85" />
    </div>
  )
}
