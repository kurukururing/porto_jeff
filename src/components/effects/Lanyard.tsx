'use client'

import { type ComponentType, useEffect, useState, useSyncExternalStore } from 'react'
import { useReducedMotion } from '@/lib/use-reduced-motion'

export type LanyardProps = { name: string; roles: string[]; label: string; photoUrl: string | null }

// Shared by the static card and the scene so swapping causes no layout shift. The box reaches up
// into the hero's top padding (-mt-40) so the strap enters from the top edge of the page. It bleeds 3rem
// sideways only once the viewport has room for it (1120px hero + 2 x 1.5rem); below that, the hero padding.
export const LANYARD_BOX = 'relative -mx-6 -mt-40 h-[calc(min(80vh,44rem)+10rem)] w-[calc(100%+3rem)] min-[1168px]:-mx-12 min-[1168px]:w-[calc(100%+6rem)]'

const Static = ({ label, lazy }: { label: string; lazy?: boolean }) => (
  <div className={`${LANYARD_BOX} flex flex-col items-center`}>
    <div aria-hidden className="h-[calc(50%-8rem)] w-6 bg-primary" />
    {/* eslint-disable-next-line @next/next/no-img-element -- tiny pre-rendered card, no optimisation needed */}
    <img src="/lanyard-static.webp" alt={label} width={320} height={450} loading={lazy ? 'lazy' : undefined} className="w-80" />
  </div>
)

type SceneType = ComponentType<LanyardProps & { fallback: React.ReactNode }>

const noop = () => () => {}
const wide = () => matchMedia('(min-width: 1024px)').matches
let glSupport: boolean | undefined
const webgl = () => {
  if (glSupport === undefined) {
    const gl = document.createElement('canvas').getContext('webgl2')
    glSupport = !!gl
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return glSupport
}

export function Lanyard(props: LanyardProps) {
  const reduced = useReducedMotion()
  const isWide = useSyncExternalStore(noop, wide, () => false)
  const hasGl = useSyncExternalStore(noop, webgl, () => false)
  // Client-only dynamic import; the scene is swapped in only once its chunk has arrived.
  const [Scene, setScene] = useState<SceneType | null>(null)
  const on = !reduced && isWide && hasGl
  useEffect(() => {
    if (!on) return
    // Safari lacks requestIdleCallback.
    const ric = 'requestIdleCallback' in window
    const load = () => void import('./LanyardScene').then((m) => setScene(() => m.default))
    const id = ric ? window.requestIdleCallback(load, { timeout: 1000 }) : window.setTimeout(load, 200)
    return () => (ric ? window.cancelIdleCallback(id) : clearTimeout(id))
  }, [on])
  // Scene's own Suspense/loading is invisible, so the static card stays until the chunk mounts.
  if (!on || !Scene) return <Static label={props.label} lazy={!isWide} />
  return <Scene {...props} fallback={<Static label={props.label} />} />
}
