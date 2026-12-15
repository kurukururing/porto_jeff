import { hash } from './rng'

export type ClusterLayout = { key: string; x: number; y: number } // label block anchor, 0..1 of the box
export type StarLayout = { cluster: number; index: number; name: string; x: number; y: number }

const clamp = (v: number) => Math.min(0.96, Math.max(0.04, v))
const RAD = Math.PI / 180

/** Skill constellation: one cluster per non-empty group, its stars on arcs above the label anchor. Shared by server and client. */
export function constellationLayout(groups: { key: string; items: string[] }[]): { clusters: ClusterLayout[]; stars: StarLayout[] } {
  const used = groups.filter((g) => g.items.length > 0)
  const m = used.length
  const clusters: ClusterLayout[] = []
  const stars: StarLayout[] = []
  used.forEach(({ key, items }, c) => {
    const x = (c + 0.5) / m
    const y = c % 2 ? 0.62 : 0.34
    clusters.push({ key, x: clamp(x), y: clamp(y) })
    const shift = ((hash(key) / 2 ** 32) * 2 - 1) * 6 // ±6°
    items.forEach((name, j) => {
      const k = Math.floor(j / 5)
      const inRing = Math.min(5, items.length - 5 * k)
      const r = 0.09 + 0.05 * k
      const a = (210 + ((j % 5) + 0.5) * (120 / inRing) + shift) * RAD // centre of its slice of [210°, 330°], y down
      stars.push({ cluster: c, index: j, name, x: clamp(x + Math.cos(a) * r * 0.6), y: clamp(y + Math.sin(a) * r) }) // 0.6: the box is ~2:1
    })
  })
  return { clusters, stars }
}
