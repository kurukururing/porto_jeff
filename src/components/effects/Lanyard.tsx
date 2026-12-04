'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { useReducedMotion } from '@/lib/use-reduced-motion'

export type LanyardProps = { name: string; roles: string[]; label: string; photoUrl: string | null }

// Same box as the scene so swapping causes no layout shift.
const Static = ({ label, lazy }: { label: string; lazy?: boolean }) => (
  <div className="flex h-[28rem] items-center justify-center">
    {/* eslint-disable-next-line @next/next/no-img-element -- tiny pre-rendered card, no optimisation needed */}
    <img src="/lanyard-static.webp" alt={label} width={256} height={384} loading={lazy ? 'lazy' : undefined} className="w-64" />
  </div>
)

const Scene = dynamic(() => import('./LanyardScene'), { ssr: false, loading: () => null })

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
  const [idle, setIdle] = useState(false)
  const on = !reduced && isWide && hasGl
  useEffect(() => {
    if (!on) return
    // Safari lacks requestIdleCallback.
    const ric = 'requestIdleCallback' in window
    const id = ric ? window.requestIdleCallback(() => setIdle(true)) : window.setTimeout(() => setIdle(true), 200)
    return () => (ric ? window.cancelIdleCallback(id) : clearTimeout(id))
  }, [on])
  // Scene's own Suspense/loading is invisible, so the static card stays until the chunk mounts.
  if (!on || !idle) return <Static label={props.label} lazy={!isWide} />
  return <Scene {...props} fallback={<Static label={props.label} />} />
}
