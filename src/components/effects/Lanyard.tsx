'use client'

import dynamic from 'next/dynamic'
import { useSyncExternalStore } from 'react'
import { useReducedMotion } from '@/lib/use-reduced-motion'

export type LanyardProps = { name: string; roles: string[]; label: string; photoUrl: string | null }

const Static = ({ label }: { label: string }) => (
  // eslint-disable-next-line @next/next/no-img-element -- tiny pre-rendered card, no optimisation needed
  <img src="/lanyard-static.webp" alt={label} width={256} height={384} className="mx-auto w-64" />
)

const Scene = dynamic(() => import('./LanyardScene'), { ssr: false })

const noop = () => () => {}
const wide = () => matchMedia('(min-width: 1024px)').matches
const webgl = () => !!document.createElement('canvas').getContext('webgl2')

export function Lanyard(props: LanyardProps) {
  const reduced = useReducedMotion()
  const isWide = useSyncExternalStore(noop, wide, () => false)
  const hasGl = useSyncExternalStore(noop, webgl, () => false)
  // Scene's own Suspense/loading is invisible, so the static card stays until the chunk mounts.
  if (reduced || !isWide || !hasGl) return <Static label={props.label} />
  return <Scene {...props} fallback={<Static label={props.label} />} />
}
