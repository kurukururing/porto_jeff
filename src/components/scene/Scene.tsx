'use client'

import { PerformanceMonitor } from '@react-three/drei'
import { addAfterEffect, Canvas, useThree, type RootState } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useState } from 'react'
import { cameraBase, DPR_STEPS, FOV, particleCount } from '@/lib/scene/budget'
import { sceneState } from '@/lib/scene/store'
import { leaveImmersive } from '@/lib/scene/use-immersive'
import { BackgroundStars } from './BackgroundStars'

// DPR_STEPS runs high → low: one rung down, or one rung up but never past the device's own ratio.
const stepDown = (dpr: number) => DPR_STEPS.find((s) => s < dpr) ?? dpr
const stepUp = (dpr: number) => Math.min(devicePixelRatio, DPR_STEPS.findLast((s) => s > dpr) ?? dpr)

function onCreated({ gl }: RootState) {
  const ctx = gl.getContext()
  const info = ctx.getExtension('WEBGL_debug_renderer_info')
  const renderer = String(ctx.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : ctx.RENDERER))
  sceneState.count = particleCount({ width: innerWidth, cores: navigator.hardwareConcurrency ?? 4, software: /swiftshader|llvmpipe|software/i.test(renderer) })
}

/** Keeps the camera where the z = 0 plane maps 1 unit to 1 CSS px, and leaves immersive mode if the GPU drops the context. */
function Lifecycle() {
  const camera = useThree((s) => s.camera)
  const canvas = useThree((s) => s.gl.domElement)
  useLayoutEffect(() => {
    const place = () => {
      sceneState.camZ = cameraBase(innerHeight)
      camera.position.set(0, 0, sceneState.camZ)
    }
    place()
    addEventListener('resize', place)
    return () => removeEventListener('resize', place)
  }, [camera])
  // Detached before R3F's own teardown, whose forceContextLoss() would otherwise read as a lost GPU.
  useEffect(() => {
    canvas.addEventListener('webglcontextlost', leaveImmersive)
    return () => canvas.removeEventListener('webglcontextlost', leaveImmersive)
  }, [canvas])
  return null
}

/** The one persistent particle canvas behind the page. Loaded lazily, client-only, in immersive mode. */
export default function Scene() {
  const [dpr, setDpr] = useState(() => Math.min(devicePixelRatio, DPR_STEPS[0]))

  useEffect(() => {
    let live = true
    let stop: (() => void) | undefined
    sceneState.readiness = 0.3
    document.fonts.ready.then(() => {
      if (!live) return
      sceneState.readiness = 0.5
      // after-effects run once R3F has rendered a frame
      stop = addAfterEffect(() => {
        stop?.()
        // a frame can still render after a context-loss fallback
        if (!document.documentElement.hasAttribute('data-immersive')) return
        sceneState.readiness = 1
        document.documentElement.setAttribute('data-scene-ready', '')
      })
    })
    return () => {
      live = false
      stop?.()
      sceneState.readiness = 0
    }
  }, [])

  return (
    <Canvas
      className="scene-canvas"
      aria-hidden="true"
      style={{ position: 'fixed', inset: 0, pointerEvents: 'none' }}
      dpr={dpr}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: FOV, near: 1, far: 60_000 }}
      onCreated={onCreated}
    >
      <PerformanceMonitor
        flipflops={3}
        onDecline={() => setDpr(stepDown)}
        onIncline={() => setDpr(stepUp)}
        onFallback={() => setDpr(Math.min(devicePixelRatio, DPR_STEPS[DPR_STEPS.length - 1]))}
      >
        <Lifecycle />
        <BackgroundStars />
      </PerformanceMonitor>
    </Canvas>
  )
}
