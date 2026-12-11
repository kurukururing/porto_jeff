export type Bound = { top: number; height: number } // document px
export type ScrollState = { from: number; to: number; t: number; active: number }

const smoothstep = (a: number, b: number, x: number) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return u * u * (3 - 2 * u)
}

const hold = (k: number): ScrollState => ({ from: k, to: k, t: 0, active: k })

/** Maps scroll position to a scene pair and morph progress; scenes hold between morph bands. */
export function computeScroll(bounds: Bound[], y: number, vh: number, maxScroll: number): ScrollState {
  const n = bounds.length
  if (n <= 1) return hold(0)
  const B = 0.25 * vh
  const Bmin = 0.08 * vh
  const s: number[] = []
  const f: number[] = []
  for (let k = 0; k < n - 1; k++) {
    const e = bounds[k + 1].top - vh / 2
    s[k] = e - B
    f[k] = e + B
  }
  // Back to front: the last band must end by maxScroll (a short last section can never
  // be centred), and bands must not overlap, so progress stays monotonic.
  for (let k = n - 2; k >= 0; k--) {
    f[k] = Math.min(f[k], k === n - 2 ? maxScroll : s[k + 1])
    s[k] = Math.max(0, Math.min(s[k], f[k] - Bmin))
  }
  for (let k = 0; k < n - 1; k++) {
    if (y < s[k]) return hold(k)
    if (y < f[k]) {
      const t = smoothstep(s[k], f[k], y)
      return { from: k, to: k + 1, t, active: t < 0.5 ? k : k + 1 }
    }
  }
  return hold(n - 1)
}

/** Fractional scene index of the viewport centre, interpolated between section centres. */
export function stepCursor(centers: number[], y: number, vh: number): number {
  const n = centers.length
  if (n === 0) return 0
  const c = y + vh / 2
  if (c <= centers[0]) return 0
  for (let i = 1; i < n; i++) {
    if (c < centers[i]) return i - 1 + (c - centers[i - 1]) / (centers[i] - centers[i - 1])
  }
  return n - 1
}
