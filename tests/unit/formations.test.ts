import { expect, test } from 'vitest'
import {
  allocate, dustPoints, EDGE_PER_PX, framePoints, hasAlpha, pathPoints, pointsFromPixels, spherePoints, STAR_CORE, starPoints,
  type Pixels, type Points,
} from '@/lib/scene/formations'
import { rng } from '@/lib/scene/rng'

const img = (w: number, h: number, f: (x: number, y: number) => [number, number, number, number]): Pixels => {
  const data = new Uint8ClampedArray(w * h * 4)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.set(f(x, y), (y * w + x) * 4)
  return { width: w, height: h, data }
}
const X = (p: Points, i: number) => p.pos[i * 3]
const Y = (p: Points, i: number) => p.pos[i * 3 + 1]

test('exact sizes and seeded determinism', () => {
  const px = img(8, 8, () => [128, 128, 128, 255])
  const a = pointsFromPixels(px, 500, { w: 80, h: 80, mode: 'image' }, rng(1))
  expect([a.pos.length, a.col.length, a.meta.length]).toEqual([1500, 2000, 500])
  expect(pointsFromPixels(px, 500, { w: 80, h: 80, mode: 'image' }, rng(1))).toEqual(a)
})
test('portrait with alpha never samples transparent pixels', () => {
  const px = img(20, 20, (x) => (x < 10 ? [255, 255, 255, 0] : [128, 128, 128, 255]))
  expect(hasAlpha(px)).toBe(true)
  const p = pointsFromPixels(px, 2000, { w: 20, h: 20, mode: 'portrait' }, rng(2))
  for (let i = 0; i < 2000; i++) expect(X(p, i)).toBeGreaterThanOrEqual(0)
})
test('an opaque photo on a bright flat background becomes a soft, centre-weighted oval', () => {
  const px = img(40, 40, () => [230, 230, 230, 255]) // bright-background JPG case
  expect(hasAlpha(px)).toBe(false)
  const p = pointsFromPixels(px, 3000, { w: 40, h: 40, mode: 'portrait' }, rng(3))
  const r2 = Array.from({ length: 3000 }, (_, i) => (X(p, i) / 20) ** 2 + (Y(p, i) / 20) ** 2)
  expect(Math.max(...r2)).toBeLessThanOrEqual(1.1)
  expect(r2.filter((v) => v < 0.5).length / 3000).toBeGreaterThan(0.5)
})
test('an all-black opaque photo still yields finite points', () => {
  const p = pointsFromPixels(img(10, 10, () => [0, 0, 0, 255]), 100, { w: 10, h: 10, mode: 'portrait' }, rng(4))
  expect(p.pos.every(Number.isFinite)).toBe(true)
})
test('image mode keeps pixel colours', () => {
  const px = img(2, 1, (x) => (x === 0 ? [255, 0, 0, 255] : [0, 0, 255, 255]))
  const p = pointsFromPixels(px, 200, { w: 2, h: 1, mode: 'image' }, rng(5))
  for (let i = 0; i < 200; i++) expect(p.col[i * 4 + (X(p, i) < 0 ? 0 : 2)]).toBeCloseTo(1)
})
test('mask mode samples only glyph pixels', () => {
  const px = img(10, 10, (x, y) => (x === 5 && y === 5 ? [255, 255, 255, 255] : [0, 0, 0, 0]))
  const p = pointsFromPixels(px, 100, { w: 10, h: 10, mode: 'mask' }, rng(6))
  for (let i = 0; i < 100; i++) {
    expect(X(p, i)).toBeGreaterThanOrEqual(0)
    expect(X(p, i)).toBeLessThanOrEqual(1)
  }
})
test('hasAlpha ignores a stray transparent pixel', () =>
  expect(hasAlpha(img(100, 100, (x, y) => [0, 0, 0, x + y === 0 ? 0 : 255]))).toBe(false))
test('allocate sums exactly', () => {
  expect(allocate(100, [1, 1, 1])).toEqual([34, 33, 33])
  expect(allocate(10, [0, 1])).toEqual([0, 10])
  expect(allocate(7, [0.5, 0.25, 0.25]).reduce((a, b) => a + b)).toBe(7)
})
test('stars: edges only chain consecutive stars inside one cluster', () => {
  const stars = [
    { x: 0, y: 0, cluster: 0, index: 0 }, { x: 100, y: 0, cluster: 0, index: 1 },
    { x: 100, y: 100, cluster: 0, index: 2 }, { x: 500, y: 500, cluster: 1, index: 0 },
  ]
  const p = starPoints(stars, 2000, rng(7))
  for (let i = 0; i < 2000; i++)
    if (p.meta[i] % 100 === 99) expect(Math.min(Math.abs(Y(p, i)), Math.abs(X(p, i) - 100))).toBeLessThan(4) // only 0-1 and 1-2
})
test('stars: cores and lines are capped; the rest is a role-less halo, in order cores → lines → halo', () => {
  const stars = [
    { x: 0, y: 0, cluster: 0, index: 0 }, { x: 100, y: 0, cluster: 0, index: 1 }, { x: 500, y: 500, cluster: 1, index: 0 },
  ]
  const p = starPoints(stars, 5000, rng(12))
  expect(p.meta.length).toBe(5000)
  const count = (m: number) => p.meta.filter((v) => v === m).length
  for (const m of [0, 1, 100]) expect(count(m)).toBe(STAR_CORE)
  expect(count(99)).toBe(Math.round(100 * EDGE_PER_PX))
  expect(count(-1)).toBe(5000 - 3 * STAR_CORE - Math.round(100 * EDGE_PER_PX))
  const phase = Array.from(p.meta, (m) => (m === -1 ? 2 : m % 100 === 99 ? 1 : 0))
  expect(phase).toEqual([...phase].sort())
  for (let i = 0; i < 5000; i++) if (p.meta[i] === -1) expect(p.col[i * 4]).toBeLessThan(0.2) // faint
})
test('stars: a budget below the caps is split proportionally, with no halo', () => {
  const stars = [{ x: 0, y: 0, cluster: 0, index: 0 }, { x: 100, y: 0, cluster: 0, index: 1 }]
  const p = starPoints(stars, 20, rng(13))
  expect(p.meta.includes(-1)).toBe(false)
  expect(p.meta.filter((v) => v === 99).length).toBeGreaterThan(0)
})
test('path: meta runs 0→1 from the first node to the last', () => {
  const nodes = [{ x: 0, y: 0 }, { x: 50, y: 300 }, { x: 0, y: 600 }]
  const p = pathPoints(nodes, 1000, rng(8))
  const lo = p.meta.indexOf(Math.min(...p.meta))
  const hi = p.meta.indexOf(Math.max(...p.meta))
  expect(Math.hypot(X(p, lo), Y(p, lo))).toBeLessThan(30)
  expect(Math.hypot(X(p, hi), Y(p, hi) - 600)).toBeLessThan(30)
  expect(p.meta.every((s) => s >= 0 && s <= 1)).toBe(true)
  // flat: depth would push the line sideways off the DOM rail under perspective
  for (let i = 0; i < 1000; i++) expect(Math.abs(p.pos[i * 3 + 2])).toBeLessThanOrEqual(3)
})
test('frames: points sit on the rectangle perimeters, split evenly', () => {
  const rects = [{ x: 0, y: 0, w: 100, h: 60 }, { x: 300, y: 0, w: 100, h: 60 }]
  const p = framePoints(rects, 1000, rng(9))
  let left = 0
  for (let i = 0; i < 1000; i++) {
    const r = X(p, i) < 150 ? (left++, rects[0]) : rects[1]
    expect(Math.abs(Math.max(Math.abs(X(p, i) - r.x) - r.w / 2, Math.abs(Y(p, i) - r.y) - r.h / 2))).toBeLessThan(3)
  }
  expect(Math.abs(left - 500)).toBeLessThanOrEqual(1)
})
test('dust stays in its box and is small', () => {
  const p = dustPoints(500, { w: 200, h: 100, d: 50 }, rng(10))
  for (let i = 0; i < 500; i++) {
    expect(Math.abs(X(p, i))).toBeLessThanOrEqual(100)
    expect(p.col[i * 4 + 3]).toBeLessThanOrEqual(0.7)
  }
})
test('intro sphere is a shell', () => {
  const p = spherePoints(300, 1000, rng(11))
  for (let i = 0; i < 300; i++) {
    const d = Math.hypot(p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2])
    expect(d).toBeGreaterThanOrEqual(600)
    expect(d).toBeLessThanOrEqual(1000)
  }
})

test('stars: a bigger budget dims the halo so its total glow stays the same', () => {
  const s = [{ x: 0, y: 0, cluster: 0, index: 0 }]
  const glow = (n: number) => {
    const p = starPoints(s, n, rng(9))
    let sum = 0
    for (let i = 0; i < n; i++) if (p.meta[i] === -1) sum += p.col[i * 4] // rgb = tint × alpha
    return sum
  }
  expect(glow(20_000)).toBeCloseTo(glow(5_000), 3)
  expect(glow(5_000) / glow(1_000)).toBeLessThan(1.2) // ≈ HALO_REF points either side of the cap
})
