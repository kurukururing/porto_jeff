'use client'

import { Suspense } from 'react'
import { useReducedMotion } from '@/lib/use-reduced-motion'
import { Director } from './Director'
import { SmoothScroll } from './SmoothScroll'

/** Client-side scene machinery mounted once in the locale layout. */
export function SceneRoot() {
  const reduced = useReducedMotion()
  return (
    <>
      {/* Director reads useSearchParams, so it needs its own boundary */}
      <Suspense fallback={null}>
        <Director />
      </Suspense>
      {!reduced && <SmoothScroll />}
    </>
  )
}
