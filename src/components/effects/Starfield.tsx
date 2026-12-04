'use client'

import { type Draw, useCanvasLoop } from './use-canvas-loop'

// Fixed seeds so the field is stable across resizes and frames.
const STARS = Array.from({ length: 120 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1
  return { x: r(1), y: r(2), z: 0.3 + r(3) * 0.7, p: r(4) * 6.28 }
})

const draw: Draw = (ctx, w, h, t, fg) => {
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = fg
  for (const s of STARS.slice(0, Math.min(STARS.length, Math.floor((w * h) / 8000)))) {
    ctx.globalAlpha = 0.2 + 0.5 * s.z * (0.6 + 0.4 * Math.sin(t / 900 + s.p))
    ctx.fillRect(s.x * w, (((s.y * h + (t / 40) * s.z * 0.2) % h) + h) % h, s.z * 2, s.z * 2)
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
