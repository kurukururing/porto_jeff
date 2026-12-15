import { expect, test, vi } from 'vitest'
import { buildFormation, type Io } from '@/lib/scene/build'
import type { AnchorSpec, SceneSpec } from '@/lib/scene/dom'
import { rng } from '@/lib/scene/rng'

const glyph = { width: 4, height: 4, data: new Uint8ClampedArray(64).fill(255) }
const el = {} as HTMLElement
const view = { w: 1440, h: 900 }
const scene = (anchors: AnchorSpec[], top = 0, height = 900): SceneSpec => ({ id: 's', label: null, top, height, anchors, key: 'k' })
const failing: Io = { loadPixels: () => Promise.reject(new Error('404')), rasterText: async () => glyph }
const portrait = (src: string): AnchorSpec => ({ kind: 'portrait', el, box: { x: 0, y: 450, w: 400, h: 500 }, src, text: 'GFJ', font: 'italic 400 16px serif' })

test('a broken photo falls back to the initials, with a warning instead of a throw', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const asked: string[] = []
  const f = await buildFormation(scene([portrait('https://x.test/a.jpg')]), 1000, view, rng(1), { ...failing, rasterText: async (t) => (asked.push(t), glyph) })
  expect(asked).toEqual(['GFJ'])
  expect(warn).toHaveBeenCalledWith('[scene] image fallback', 'https://x.test/a.jpg')
  expect(f.pos).toHaveLength(3000)
  expect(f.pos.every(Number.isFinite)).toBe(true)
})
test('an empty photo goes straight to the initials', async () => {
  let loads = 0
  await buildFormation(scene([portrait('')]), 500, view, rng(2), { loadPixels: async () => (loads++, glyph), rasterText: async () => glyph })
  expect(loads).toBe(0)
})
test('a cover that fails to load becomes a frame around its box', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  const box = { x: 100, y: 500, w: 320, h: 200 }
  const f = await buildFormation(scene([{ kind: 'image', el, box, src: 'https://x.test/c.jpg' }]), 2000, view, rng(3), failing)
  let onEdge = 0
  for (let i = 0; i < 2000; i++) {
    const dx = Math.abs(f.pos[i * 3] - box.x) - box.w / 2
    const dy = Math.abs(f.pos[i * 3 + 1] - box.y) - box.h / 2
    if (Math.abs(Math.max(dx, dy)) < 3) onEdge++
  }
  expect(onEdge / 2000).toBeGreaterThan(0.85) // ±11% sisanya debu
})
test('a scene without anchors is dust over its own section', async () => {
  const f = await buildFormation(scene([], 1000, 800), 500, view, rng(4), failing)
  expect(f.doc).toBe(true)
  for (let i = 0; i < 500; i++) {
    expect(Math.abs(f.pos[i * 3])).toBeLessThanOrEqual(0.6 * view.w)
    expect(f.pos[i * 3 + 1]).toBeGreaterThanOrEqual(1000)
    expect(f.pos[i * 3 + 1]).toBeLessThanOrEqual(1800)
  }
})
test('anchors with nothing to draw count as absent: no blob at a box centre', async () => {
  const box = { x: 0, y: 450, w: 400, h: 300 }
  const f = await buildFormation(
    scene([{ kind: 'stars', el, box, stars: [] }, { kind: 'path', el, box, nodes: [] }, { kind: 'frames', el, box, rects: [] }, { kind: 'covers', el, items: [] }]),
    300, view, rng(5), failing,
  )
  expect(f.doc).toBe(true)
  expect(f.kind).toBe(0)
  const atCentre = Array.from({ length: 300 }, (_, i) => Math.hypot(f.pos[i * 3] - box.x, f.pos[i * 3 + 1] - box.y)).filter((d) => d < 5)
  expect(atCentre.length).toBeLessThan(5)
})
test('mixed anchors fill exactly n points, every one finite', async () => {
  const box = { x: -200, y: 400, w: 300, h: 200 }
  const f = await buildFormation(
    scene([
      portrait(''),
      { kind: 'text', el, box, text: '12', font: '16px serif' },
      { kind: 'stars', el, box, stars: [{ x: 0, y: 0, cluster: 0, index: 0 }, { x: 40, y: 10, cluster: 0, index: 1 }] },
      { kind: 'frames', el, box, rects: [{ x: 0, y: 0, w: 80, h: 50 }] },
    ]),
    1001, view, rng(6), failing,
  )
  expect([f.pos.length, f.col.length, f.meta.length]).toEqual([3003, 4004, 1001])
  expect(f.pos.every(Number.isFinite)).toBe(true)
  expect(f.kind).toBe(1)
})
test('covers live in world space, one cover per D along -z, y flipped up', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  const f = await buildFormation(scene([{ kind: 'covers', el, items: [{ src: '', center: 0 }, { src: 'https://x.test/b.jpg', center: 900 }] }]), 1000, view, rng(7), failing)
  expect(f.doc).toBe(false)
  const D = 1.25 * (900 / 2 / Math.tan((35 * Math.PI) / 360))
  const near = (z: number) => Array.from({ length: 1000 }, (_, i) => f.pos[i * 3 + 2]).filter((v) => Math.abs(v - z) < 5).length
  expect(near(0)).toBeGreaterThan(350)
  expect(near(-D)).toBeGreaterThan(350)
})
