import { expect, test } from 'vitest'
import { constellationLayout } from '@/lib/scene/constellation'

const real = [
  { key: 'frontend', items: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Tailwind'] },
  { key: 'backend', items: ['Node.js'] },
  { key: 'database', items: ['PostgreSQL', 'Supabase'] },
  { key: 'uiux', items: ['Figma'] },
  { key: 'tools', items: ['Git', 'GitHub', 'VS Code', 'Vercel', 'Netlify', 'Postman', 'Docker', 'Notion'] },
]
const L = constellationLayout(real)

test('one cluster per group, one star per skill, all inside the box', () => {
  expect(L.clusters).toHaveLength(5)
  expect(L.stars).toHaveLength(19)
  for (const p of [...L.clusters, ...L.stars]) for (const v of [p.x, p.y]) {
    expect(v).toBeGreaterThanOrEqual(0.04)
    expect(v).toBeLessThanOrEqual(0.96)
  }
})
test('deterministic', () => expect(constellationLayout(real)).toEqual(L))
test('stars sit above their label anchor and near it', () => {
  for (const s of L.stars) {
    const c = L.clusters[s.cluster]
    expect(s.y).toBeLessThanOrEqual(c.y - 0.03)
    expect(Math.hypot(s.x - c.x, s.y - c.y)).toBeLessThanOrEqual(0.2)
  }
})
test('stars never pile up', () => {
  for (const [i, a] of L.stars.entries()) for (const b of L.stars.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(0.02)
})
test('empty groups are skipped', () =>
  expect(constellationLayout([{ key: 'a', items: [] }, { key: 'b', items: ['x'] }]).clusters.map((c) => c.key)).toEqual(['b']))
