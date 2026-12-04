'use client'

import { type ComponentType, useEffect, useState, useSyncExternalStore } from 'react'
import { useReducedMotion } from '@/lib/use-reduced-motion'

export type LanyardProps = { name: string; roles: string[]; label: string; photoUrl: string | null }

// Same box as the scene so swapping causes no layout shift.
const Static = ({ label, lazy }: { label: string; lazy?: boolean }) => (
  <div className="flex h-[28rem] items-center justify-center">
    {/* eslint-disable-next-line @next/next/no-img-element -- tiny pre-rendered card, no optimisation needed */}
    <img src="/lanyard-static.webp" alt={label} width={256} height={384} loading={lazy ? 'lazy' : undefined} className="w-64" />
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
