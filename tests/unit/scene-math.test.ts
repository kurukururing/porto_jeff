import { describe, expect, test } from 'vitest'
import { cameraBase, particleCount } from '@/lib/scene/budget'
import { openerStep } from '@/lib/scene/opener'
import { hash, rng } from '@/lib/scene/rng'
import { computeScroll, stepCursor } from '@/lib/scene/scroll'

const vh = 800
// hero, about, skills, and a short contact; document height 3400, so maxScroll 2600
const bounds = [{ top: 0, height: 800 }, { top: 800, height: 1200 }, { top: 2000, height: 900 }, { top: 2900, height: 500 }]
const max = 2600

describe('scene math', () => {
  test('holds the first scene at the top', () =>
    expect(computeScroll(bounds, 0, vh, max)).toEqual({ from: 0, to: 0, t: 0, active: 0 }))
  test('morphs around the edge where the next section meets mid-viewport', () => {
    const s = computeScroll(bounds, 400, vh, max) // edge 0|1 = 800 - vh/2
    expect(s).toMatchObject({ from: 0, to: 1, active: 1 })
    expect(s.t).toBeCloseTo(0.5, 2)
  })
  test('holds between morph bands', () =>
    expect(computeScroll(bounds, 700, vh, max)).toEqual({ from: 1, to: 1, t: 0, active: 1 }))
  test('a short last section is fully formed at the page bottom', () =>
    expect(computeScroll(bounds, max, vh, max)).toEqual({ from: 3, to: 3, t: 0, active: 3 }))
  test('progress never goes backwards and every scene is reachable', () => {
    const crowded = [...bounds.slice(0, 3), { top: 2900, height: 120 }, { top: 3020, height: 120 }] // maxScroll 2340
    for (const [b, m] of [[bounds, max], [crowded, 2340]] as const) {
      let last = -1
      const seen = new Set<number>()
      for (let y = 0; y <= m; y += 5) {
        const s = computeScroll(b, y, vh, m)
        expect(s.from + s.t).toBeGreaterThanOrEqual(last)
        last = s.from + s.t
        seen.add(s.active)
      }
      expect(seen.size).toBe(b.length)
    }
  })
  test('single scene', () =>
    expect(computeScroll([{ top: 0, height: 500 }], 123, vh, 0)).toEqual({ from: 0, to: 0, t: 0, active: 0 }))

  test('stepCursor', () => {
    expect(stepCursor([1000, 2000, 3000], 600, vh)).toBe(0) // c = y + vh/2
    expect(stepCursor([1000, 2000, 3000], 1100, vh)).toBeCloseTo(0.5)
    expect(stepCursor([1000, 2000, 3000], 9000, vh)).toBe(2)
    expect(stepCursor([], 500, vh)).toBe(0)
  })
  test('cameraBase maps the z = 0 plane to CSS pixels', () => expect(cameraBase(800)).toBeCloseTo(1268.6, 0))
  test('particleCount', () => {
    expect(particleCount({ width: 1440, cores: 8, software: false })).toBe(100_000)
    expect(particleCount({ width: 1440, cores: 4, software: false })).toBe(60_000)
    expect(particleCount({ width: 390, cores: 8, software: false })).toBe(36_000)
    expect(particleCount({ width: 1440, cores: 8, software: true })).toBe(20_000)
  })
  test('opener closes at the 3 s cap even if the scene never gets ready', () => {
    expect(openerStep(0.2, 0.3, 2999).done).toBe(false)
    expect(openerStep(0.2, 0.3, 3000)).toEqual({ shown: 1, done: true })
  })
  test('opener waits the minimum time, then closes once ready', () => {
    expect(openerStep(1, 1, 500).done).toBe(false)
    let s = { shown: 0, done: false }
    let ms = 0
    while (!s.done) {
      s = openerStep(s.shown, 1, (ms += 16))
      expect(ms).toBeLessThan(3000)
    }
    expect(ms).toBeGreaterThanOrEqual(900)
  })
  test('opener counter never runs ahead of readiness or backwards', () => {
    let shown = 0
    for (let ms = 0; ms < 2000; ms += 16) {
      const s = openerStep(shown, 0.5, ms)
      expect(s.shown).toBeGreaterThanOrEqual(shown)
      expect(s.shown).toBeLessThanOrEqual(0.5)
      shown = s.shown
    }
  })
  test('rng is seeded and in range; hash is stable', () => {
    const a = rng(7)
    const b = rng(7)
    for (let i = 0; i < 100; i++) {
      const v = a()
      expect(v).toBe(b())
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
    expect(hash('frontend')).toBe(hash('frontend'))
    expect(hash('a')).not.toBe(hash('b'))
  })
})
