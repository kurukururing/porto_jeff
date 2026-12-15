// SceneSpec → Formation. No direct DOM access: image and text I/O comes in through `io`, so this runs in node tests.
import { cameraBase } from './budget'
import type { AnchorSpec, SceneSpec } from './dom'
import { allocate, concat, dustPoints, framePoints, pathPoints, pointsFromPixels, spherePoints, starPoints, type Pixels, type Points } from './formations'
import { loadPixels, rasterText } from './raster'

/** doc: document px (y down), placed by the shader each frame; else world space. kind 1 = constellation (meta = cluster·100 + index, 99 = line), 2 = path (meta = s). */
export type Formation = Points & { doc: boolean; kind: 0 | 1 | 2 }
export type Io = { loadPixels: typeof loadPixels; rasterText: typeof rasterText }

type View = { w: number; h: number }
type Rand = () => number
type Covers = Extract<AnchorSpec, { kind: 'covers' }>
type Placed = Exclude<AnchorSpec, Covers>

const DUST = 0.12

const shift = (p: Points, dx: number, dy: number, dz = 0, flipY = false): Points => {
  for (let i = 0; i < p.meta.length; i++) {
    p.pos[i * 3] += dx
    p.pos[i * 3 + 1] = dy + (flipY ? -p.pos[i * 3 + 1] : p.pos[i * 3 + 1])
    p.pos[i * 3 + 2] += dz
  }
  return p
}

// "contain": the largest w×h with the picture's ratio that fits the box
export const contain = (px: { width: number; height: number }, w: number, h: number) => {
  const a = px.width / px.height
  return a > w / h ? { w, h: w / a } : { w: h * a, h }
}

/** Never throws: a failed image is logged and returns null so the caller's fallback runs. An empty src is not a failure. */
async function image(src: string, io: Io): Promise<Pixels | null> {
  if (!src) return null
  try {
    return await io.loadPixels(src)
  } catch {
    console.warn('[scene] image fallback', src)
    return null
  }
}

// R6: builders turn empty input into n points stacked at the origin, so such anchors count as absent.
const drawable = (a: AnchorSpec) => {
  switch (a.kind) {
    case 'portrait': return Boolean(a.src || a.text)
    case 'text': return Boolean(a.text)
    case 'stars': return a.stars.length > 0
    case 'path': return a.nodes.length > 0
    case 'frames': return a.rects.length > 0
    case 'covers': return a.items.length > 0
    default: return true
  }
}

async function placed(a: Placed, n: number, r: Rand, io: Io): Promise<Points> {
  const { w, h } = a.box
  switch (a.kind) {
    case 'portrait': {
      const px = await image(a.src, io)
      if (px) return pointsFromPixels(px, n, { ...contain(px, w, h), mode: 'portrait', depth: 60 }, r)
      return pointsFromPixels(await io.rasterText(a.text, a.font, w, h), n, { w, h, mode: 'mask' }, r)
    }
    case 'image': {
      const px = await image(a.src, io)
      return px ? pointsFromPixels(px, n, { ...contain(px, w, h), mode: 'image' }, r) : framePoints([{ x: 0, y: 0, w, h }], n, r)
    }
    case 'text':
      return pointsFromPixels(await io.rasterText(a.text, a.font, w, h), n, { w, h, mode: 'mask' }, r)
    case 'stars':
      return starPoints(a.stars, n, r)
    case 'path':
      return pathPoints(a.nodes, n, r)
    case 'frames':
      return framePoints(a.rects, n, r)
  }
}

/** Spacing between project covers along −z. */
export const coverDepth = (vh: number) => 1.25 * cameraBase(vh)

/** Centre (x, y) and box (w × h) of every project cover, world units; cover i sits at z = −i·D. Shared with CoverPlanes. */
export function coverLayout({ w: vw, h: vh }: View) {
  const wide = vw >= 1024
  const w = wide ? Math.min(0.46 * vw, 760) : 0.84 * vw
  return { D: coverDepth(vh), x: wide ? 0.16 * vw : 0, y: wide ? 0 : 0.12 * vh, w, h: w / 1.6 }
}

// World space, y up: cover i sits D further down -z. Its doc `center` only drives the camera (Scene Lifecycle).
// Builds run one after another throughout, so the shared seeded rng stays deterministic.
async function covers(a: Covers, n: number, view: View, r: Rand, io: Io): Promise<Formation> {
  const { w: vw, h: vh } = view
  const { D, x, y, w, h } = coverLayout(view)
  const m = a.items.length
  const [nCovers, nDust] = allocate(n, [1, DUST])
  const per = allocate(nCovers, a.items.map(() => 1))
  const parts: Points[] = []
  for (const [i, item] of a.items.entries()) {
    const px = await image(item.src, io)
    const p = px ? pointsFromPixels(px, per[i], { ...contain(px, w, h), mode: 'image' }, r) : framePoints([{ x: 0, y: 0, w, h }], per[i], r)
    parts.push(shift(p, x, y, -i * D, true))
  }
  const dust = shift(dustPoints(nDust, { w: 1.2 * vw, h: vh, d: m * D }, r), 0, 0, (-(m - 1) * D) / 2)
  return { ...concat([...parts, dust]), doc: false, kind: 0 }
}

/** Exactly n points: each anchor gets its allocate() share, plus 12% dust over the section (never a prefix slice). */
export async function buildFormation(scene: SceneSpec, n: number, view: View, r: Rand, io: Io = { loadPixels, rasterText }): Promise<Formation> {
  const anchors = scene.anchors.filter(drawable)
  // A covers scene is world space; the plan's markup puts no doc anchors beside it.
  const cover = anchors.find((a): a is Covers => a.kind === 'covers')
  if (cover) return covers(cover, n, view, r, io)

  const list = anchors as Placed[]
  const weights = list.map((a) => (a.kind === 'text' ? 0.35 : 1))
  const sum = weights.reduce((a, b) => a + b, 0)
  const counts = list.length ? allocate(n, [...weights, DUST * sum]) : [n]
  const parts: Points[] = []
  for (const [i, a] of list.entries()) parts.push(shift(await placed(a, counts[i], r, io), a.box.x, a.box.y))
  parts.push(shift(dustPoints(counts[list.length], { w: 1.2 * view.w, h: scene.height, d: 600 }, r), 0, scene.top + scene.height / 2))
  const kind = list.some((a) => a.kind === 'stars') ? 1 : list.some((a) => a.kind === 'path') ? 2 : 0
  return { ...concat(parts), doc: true, kind }
}

/** Opening cloud: a loose sphere around the world origin. */
export function introFormation(n: number, view: View, r: Rand): Formation {
  return { ...spherePoints(n, 0.9 * Math.max(view.w, view.h), r), doc: false, kind: 0 }
}
