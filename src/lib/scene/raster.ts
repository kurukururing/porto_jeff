// Browser-only: turns images and text into Pixels for the formation builders.
import type { Pixels } from './formations'

/** Same-origin, already downsized copy of an image: the canvas is never tainted. */
export function sampleUrl(src: string, w: 384 | 1080): string {
  return `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`
}

const context = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('2d canvas unavailable')
  return ctx
}

/** Rejects on any failed or empty decode, so the caller's fallback runs (a 0×0 image would sample NaN). */
export async function loadPixels(src: string): Promise<Pixels> {
  const img = new Image()
  img.src = sampleUrl(src, 384)
  await img.decode()
  const { naturalWidth: w, naturalHeight: h } = img
  if (!w || !h) throw new Error(`empty image: ${src}`)
  const ctx = context(w, h)
  ctx.drawImage(img, 0, 0)
  return { width: w, height: h, data: ctx.getImageData(0, 0, w, h).data }
}

/** White text centred and scaled to fit a w×h canvas (longest side ≤ 512 px) once its font has loaded. */
export async function rasterText(text: string, font: string, w: number, h: number): Promise<Pixels> {
  await document.fonts.load(font, text)
  const k = Math.min(1, 512 / Math.max(w, h, 1))
  const cw = Math.max(1, Math.round(w * k))
  const ch = Math.max(1, Math.round(h * k))
  const ctx = context(cw, ch)
  ctx.font = font
  const m = ctx.measureText(text)
  const tw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight
  const th = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
  if (tw > 0 && th > 0) {
    const s = Math.min(cw / tw, ch / th)
    ctx.translate(cw / 2, ch / 2)
    ctx.scale(s, s)
    ctx.fillStyle = '#fff'
    // centre the ink box, not the advance box (italics overhang)
    ctx.fillText(text, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2)
  }
  return { width: cw, height: ch, data: ctx.getImageData(0, 0, cw, ch).data }
}
