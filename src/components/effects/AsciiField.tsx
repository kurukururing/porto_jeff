'use client'

import { type Draw, useCanvasLoop } from './use-canvas-loop'

const CHARS = ' .:-=+*#'

const draw: Draw = (ctx, w, h, t, fg) => {
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = fg
  // bigger cells on small canvases keeps the glyph count (and cost) roughly constant
  const CELL = Math.max(14, Math.round(Math.sqrt((w * h) / 4000)))
  ctx.font = `${CELL}px "JetBrains Mono", monospace`
  ctx.textBaseline = 'top'
  const s = t / 1500
  for (let y = 0; y < h; y += CELL) {
    for (let x = 0; x < w; x += CELL * 0.7) {
      const v = (Math.sin(x / 90 + s) + Math.sin(y / 60 - s * 0.8) + Math.sin((x + y) / 120 + s * 0.5) + 3) / 6
      const c = Math.floor(v * (CHARS.length - 1))
      if (!c) continue
      ctx.globalAlpha = 0.25 + v * 0.5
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
      <div data-testid="ascii-scrim" className="absolute inset-0 bg-background/92" />
    </div>
  )
}
