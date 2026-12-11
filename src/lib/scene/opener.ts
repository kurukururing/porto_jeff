export const OPENER_MAX_MS = 3000
export const OPENER_MIN_MS = 900

export function openerStep(shown: number, readiness: number, elapsedMs: number): { shown: number; done: boolean } {
  if (elapsedMs >= OPENER_MAX_MS) return { shown: 1, done: true }
  // Ease toward readiness; never ahead of it, never backwards.
  const next = Math.max(shown, Math.min(readiness, shown + (readiness - shown) * 0.15))
  return { shown: next, done: elapsedMs >= OPENER_MIN_MS && readiness >= 1 && next >= 0.99 }
}
