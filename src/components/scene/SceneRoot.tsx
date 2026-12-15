'use client'

import dynamic from 'next/dynamic'
import { Component, Suspense, type ReactNode } from 'react'
import { leaveImmersive, useImmersive } from '@/lib/scene/use-immersive'
import { useReducedMotion } from '@/lib/use-reduced-motion'
import { Director } from './Director'
import { Opener } from './Opener'
import { SmoothScroll } from './SmoothScroll'

const Scene = dynamic(() => import('./Scene'), { ssr: false })

/** Anything thrown by the canvas (or its chunk failing to load) drops back to the plain HTML page. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    leaveImmersive()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/** Client-side scene machinery mounted once in the locale layout. */
export function SceneRoot() {
  const reduced = useReducedMotion()
  const immersive = useImmersive()
  return (
    <>
      {/* Director reads useSearchParams, so it needs its own boundary */}
      <Suspense fallback={null}>
        <Director />
      </Suspense>
      {!reduced && <SmoothScroll />}
      {immersive && <Opener />}
      {immersive && (
        <SceneBoundary>
          <Scene />
        </SceneBoundary>
      )}
    </>
  )
}
