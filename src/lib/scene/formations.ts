// Pure builders that turn inputs into particle point clouds.
// Coordinates are px, y points down like the DOM, and the box centre is the origin.

export type Pixels = { width: number; height: number; data: Uint8ClampedArray } // RGBA, row by row
// pos: n x 3 · col: n x 4 (r, g, b in 0..1, size) · meta: n x 1 (-1 = no role)
export type Points = { pos: Float32Array; col: Float32Array; meta: Float32Array }

export const TINT: [number, number, number] = [0.86, 0.91, 1]

type Rand = () => number

// meta defaults to -1 so shaders never read an unassigned point as "cluster 0, star 0".
const make = (n: number): Points => ({
  pos: new Float32Array(n * 3),
  col: new Float32Array(n * 4),
  meta: new Float32Array(n).fill(-1),
})

const put = (p: Points, i: number, x: number, y: number, z: number, size: number, k = 1, meta = -1) => {
  p.pos[i * 3] = x
  p.pos[i * 3 + 1] = y
  p.pos[i * 3 + 2] = z
  p.col[i * 4] = TINT[0] * k
  p.col[i * 4 + 1] = TINT[1] * k
  p.col[i * 4 + 2] = TINT[2] * k
  p.col[i * 4 + 3] = size
  p.meta[i] = meta
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const oval = (u: number, v: number) => 1 - smoothstep(0.55, 1, Math.hypot(u, v))
const gauss = (r: Rand) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()) // 1 - r() avoids log(0)
const jit = (r: Rand, a: number) => (r() * 2 - 1) * a

// Largest remainder: leftovers go to the biggest fractions, ties to the lowest index.
export function allocate(n: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0)
  const w = sum > 0 ? weights : weights.map(() => 1)
  const total = sum > 0 ? sum : w.length
  const quota = w.map((x) => (n * x) / total)
  const out = quota.map(Math.floor)
  let left = n - out.reduce((a, b) => a + b, 0)
  const order = quota.map((q, i) => i).sort((a, b) => quota[b] - out[b] - (quota[a] - out[a]) || a - b)
  for (let k = 0; left > 0 && order.length; k = (k + 1) % order.length, left--) out[order[k]]++
  return out
}

export function concat(parts: Points[]): Points {
  const n = parts.reduce((a, p) => a + p.meta.length, 0)
  const out = make(n)
  let o = 0
  for (const p of parts) {
    out.pos.set(p.pos, o * 3)
    out.col.set(p.col, o * 4)
    out.meta.set(p.meta, o)
    o += p.meta.length
  }
  return out
}

// A stray transparent pixel (<1%) must not flip a flat JPG into the alpha path.
export function hasAlpha(px: Pixels): boolean {
  const total = px.width * px.height
  let n = 0
  for (let i = 3; i < px.data.length; i += 4) if (px.data[i] < 250) n++
  return n >= total * 0.01
}

export function pointsFromPixels(
  px: Pixels,
  n: number,
  o: { w: number; h: number; mode: 'portrait' | 'image' | 'mask'; depth?: number },
  r: Rand,
): Points {
  const { width, height, data } = px
  const { w, h, mode } = o
  const depth = o.depth ?? 60
  const alpha = mode === 'portrait' && hasAlpha(px)
  const luma = (i: number) => (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255
  const cum = new Float64Array(width * height)

  // fallback: all-zero weights (e.g. an all-black photo) would starve sampling, so use the oval alone / flat weight.
  const build = (fallback: boolean) => {
    let acc = 0
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = y * width + x
        const ov = oval(((x + 0.5) / width) * 2 - 1, ((y + 0.5) / height) * 2 - 1)
        let wt: number
        if (fallback) wt = mode === 'portrait' ? ov : 1
        else if (mode === 'image') wt = 1
        else if (mode === 'mask') wt = data[i * 4 + 3] / 255
        else if (alpha) wt = (data[i * 4 + 3] / 255) * (0.25 + 0.75 * luma(i))
        else wt = ov * smoothstep(0.08, 0.35, luma(i))
        cum[i] = acc += wt
      }
    }
    return acc
  }
  let total = build(false)
  if (total <= 0) total = build(true)

  const out = make(n)
  for (let k = 0; k < n; k++) {
    // first pixel whose cumulative weight exceeds the target (zero-weight pixels are never picked)
    const t = r() * total
    let lo = 0
    let hi = cum.length - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (cum[mid] > t) hi = mid
      else lo = mid + 1
    }
    const px0 = lo % width
    const py0 = (lo / width) | 0
    const x = ((px0 + r()) / width) * w - w / 2
    const y = ((py0 + r()) / height) * h - h / 2
    const l = luma(lo)
    if (mode === 'image') {
      put(out, k, x, y, (r() - 0.5) * 4, 1)
      out.col[k * 4] = data[lo * 4] / 255
      out.col[k * 4 + 1] = data[lo * 4 + 1] / 255
      out.col[k * 4 + 2] = data[lo * 4 + 2] / 255
    } else if (mode === 'mask') {
      put(out, k, x, y, (r() - 0.5) * 4, 1, 1) // luma treated as 1
    } else {
      put(out, k, x, y, (l - 0.5) * depth, 0.6 + 1.4 * l, 0.55 + 0.45 * l)
    }
  }
  return out
}

export const STAR_CORE = 24 // points per star core
export const EDGE_PER_PX = 0.6 // line points per px of edge length (doc px)
export const HALO_REF = 1100 // halo points per star the halo alpha was tuned at (software tier)

export function starPoints(
  stars: { x: number; y: number; cluster: number; index: number }[],
  n: number,
  r: Rand,
): Points {
  const byKey = new Map(stars.map((s) => [`${s.cluster}:${s.index}`, s]))
  const edges: [typeof stars[number], typeof stars[number]][] = []
  for (const s of stars) {
    const nx = byKey.get(`${s.cluster}:${s.index + 1}`)
    if (nx) edges.push([s, nx])
  }
  const out = make(n)
  // Additive blending saturates fast: cap cores and lines so stars stay crisp and the highlight dimming reads.
  const lens = edges.map(([a, b]) => Math.hypot(b.x - a.x, b.y - a.y))
  const want = [stars.length * STAR_CORE, Math.round(lens.reduce((a, b) => a + b, 0) * EDGE_PER_PX)]
  const [nCore, nEdge] = want[0] + want[1] > n ? allocate(n, want) : want
  let i = 0
  const per = allocate(nCore, stars.map(() => 1))
  stars.forEach((s, k) => {
    for (let j = 0; j < per[k]; j++)
      put(out, i++, s.x + gauss(r), s.y + gauss(r), gauss(r), 1.6, 1, s.cluster * 100 + s.index)
  })
  const perEdge = allocate(nEdge, lens)
  edges.forEach(([a, b], k) => {
    for (let j = 0; j < perEdge[k]; j++) {
      const t = (j + r()) / perEdge[k] // stratified: an even line, no gaps or clumps
      put(out, i++, a.x + (b.x - a.x) * t + jit(r, 0.6), a.y + (b.y - a.y) * t + jit(r, 0.6), jit(r, 0.6), 0.8, 0.9, a.cluster * 100 + 99)
    }
  })
  // The rest: a faint, wide halo round each star, no role (meta -1). Alpha falls with density so a
  // high-tier budget (5× the points) glows like the tuned ~1100 points per star, not 5× brighter.
  const haloAlpha = stars.length ? 0.15 * Math.min(1, HALO_REF / ((n - i) / stars.length)) : 0
  for (let k = 0; i < n && stars.length; k = (k + 1) % stars.length) {
    const s = stars[k]
    put(out, i++, s.x + gauss(r) * 50, s.y + gauss(r) * 50, gauss(r) * 20, 0.6, haloAlpha)
  }
  return out
}

// Catmull-Rom through all nodes, with the end nodes duplicated as their own neighbours.
export function pathPoints(nodes: { x: number; y: number }[], n: number, r: Rand): Points {
  const out = make(n)
  const m = nodes.length
  for (let i = 0; i < n; i++) {
    const s = (i + r()) / n // stratified, so both ends are always covered
    let x: number
    let y: number
    if (m <= 1) {
      x = nodes[0]?.x ?? 0
      y = (nodes[0]?.y ?? 0) + (s * 2 - 1) * 120
    } else {
      const f = s * (m - 1)
      const k = Math.min(m - 2, Math.floor(f))
      const t = f - k
      const p0 = nodes[Math.max(0, k - 1)], p1 = nodes[k], p2 = nodes[k + 1], p3 = nodes[Math.min(m - 1, k + 2)]
      const cr = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
      x = cr(p0.x, p1.x, p2.x, p3.x)
      y = cr(p0.y, p1.y, p2.y, p3.y)
    }
    put(out, i, x + jit(r, 3), y + jit(r, 3), jit(r, 3), 1.1, 1, s) // flat z: any depth shifts the line sideways off the DOM rail under perspective
  }
  return out
}

export function framePoints(rects: { x: number; y: number; w: number; h: number }[], n: number, r: Rand): Points {
  const out = make(n)
  const per = allocate(n, rects.map(() => 1))
  let i = 0
  rects.forEach((q, k) => {
    const perim = 2 * (q.w + q.h)
    for (let j = 0; j < per[k]; j++) {
      let d = ((j + r()) / per[k]) * perim // even spacing along the perimeter
      let x: number
      let y: number
      if (d < q.w) [x, y] = [-q.w / 2 + d, -q.h / 2]
      else if ((d -= q.w) < q.h) [x, y] = [q.w / 2, -q.h / 2 + d]
      else if ((d -= q.h) < q.w) [x, y] = [q.w / 2 - d, q.h / 2]
      else [x, y] = [-q.w / 2, q.h / 2 - (d - q.w)]
      put(out, i++, q.x + x + jit(r, 1.5), q.y + y + jit(r, 1.5), jit(r, 1.5), 1)
    }
  })
  return out
}

export function dustPoints(n: number, box: { w: number; h: number; d: number }, r: Rand): Points {
  const out = make(n)
  for (let i = 0; i < n; i++) put(out, i, jit(r, box.w / 2), jit(r, box.h / 2), jit(r, box.d / 2), 0.6, 0.35)
  return out
}

export function spherePoints(n: number, radius: number, r: Rand): Points {
  const out = make(n)
  for (let i = 0; i < n; i++) {
    const z = r() * 2 - 1
    const phi = r() * 2 * Math.PI
    const s = Math.sqrt(1 - z * z)
    const d = radius * (0.6 + 0.4 * r())
    put(out, i, d * s * Math.cos(phi), d * s * Math.sin(phi), d * z, 0.9)
  }
  return out
}
