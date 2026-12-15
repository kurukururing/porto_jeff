import { useSyncExternalStore } from 'react'
import type { SceneSpec } from './dom'
import type { Bound, ScrollState } from './scroll'

/** Shared mutable scene state: the Director writes it, the canvas reads it every frame. */
export const sceneState = {
  scenes: [] as SceneSpec[],
  bounds: [] as Bound[],
  maxScroll: 0,
  scroll: { from: 0, to: 0, t: 0, active: 0 } as ScrollState,
  pointer: { x: 0, y: 0, inside: false }, // viewport px
  highlight: { cluster: -1, star: -1 },
  readiness: 0,
  count: 0,
  camZ: 0,
  coverView: null as { w: number; h: number } | null, // view the covers formation was built with: camera and CoverPlanes use its spacing
  path: 0,
  built: {} as Record<string, string>, // scene id → key of the formation already built
}

// Test hook for e2e specs; never shipped to production.
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') Object.assign(window, { __scene: sceneState })

export type Indicator = { index: number; total: number; label: string } // index is 1-based

let indicator: Indicator | null = null
const listeners = new Set<() => void>()

export function setIndicator(next: Indicator | null): void {
  indicator = next
  listeners.forEach((l) => l())
}

const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function useIndicator(): Indicator | null {
  return useSyncExternalStore(subscribe, () => indicator, () => null)
}
