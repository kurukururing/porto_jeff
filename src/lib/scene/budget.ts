export const FOV = 35
export const DPR_STEPS = [1.5, 1.25, 1, 0.75] as const

/** Camera distance at which the z = 0 plane maps 1 unit to 1 CSS px. */
export function cameraBase(vh: number): number {
  return vh / 2 / Math.tan((FOV * Math.PI) / 360)
}

export function particleCount(d: { width: number; cores: number; software: boolean }): number {
  if (d.software) return 20_000
  if (d.width < 768) return 36_000
  if (d.cores <= 4) return 60_000
  return 100_000
}
