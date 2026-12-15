'use client'

import { PerformanceMonitor } from '@react-three/drei'
import { Canvas, useFrame, useThree, type RootState } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import { cameraBase, DPR_STEPS, FOV, particleCount } from '@/lib/scene/budget'
import { coverDepth } from '@/lib/scene/build'
import { coversOf, type SceneSpec } from '@/lib/scene/dom'
import { stepCursor } from '@/lib/scene/scroll'
import { sceneState } from '@/lib/scene/store'
import { leaveImmersive } from '@/lib/scene/use-immersive'
import { BackgroundStars } from './BackgroundStars'
import { CoverPlanes } from './CoverPlanes'
import { Particles } from './Particles'

// DPR_STEPS runs high → low: one rung down, or one rung up but never past the device's own ratio.
const stepDown = (dpr: number) => DPR_STEPS.find((s) => s < dpr) ?? dpr
const stepUp = (dpr: number) => Math.min(devicePixelRatio, DPR_STEPS.findLast((s) => s > dpr) ?? dpr)

function onCreated({ gl }: RootState) {
  const ctx = gl.getContext()
  const info = ctx.getExtension('WEBGL_debug_renderer_info')
  const renderer = String(ctx.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : ctx.RENDERER))
  sceneState.count = particleCount({ width: innerWidth, cores: navigator.hardwareConcurrency ?? 4, software: /swiftshader|llvmpipe|software/i.test(renderer) })
}

let seen: SceneSpec[] | null = null
let centers: number[] = [] // document y of each project step, cached per measured scene list

/**
 * The one owner of camera z: where the z = 0 plane maps 1 unit to 1 CSS px, minus the fly-through, which reaches
 * cover i (z = −i·D) when step i sits at the viewport centre. Also leaves immersive mode if the GPU drops the context.
 */
function Lifecycle() {
  const canvas = useThree((s) => s.gl.domElement)
  // Runs before Particles and CoverPlanes (sibling order), which read sceneState.camZ in the same frame.
  useFrame(({ camera }) => {
    const S = sceneState
    if (S.scenes !== seen) {
      seen = S.scenes
      centers = coversOf(seen)?.anchor.items.map((i) => i.center) ?? []
    }
    S.camZ = cameraBase(innerHeight) - stepCursor(centers, scrollY, innerHeight) * coverDepth(S.coverView?.h ?? innerHeight)
    camera.position.set(0, 0, S.camZ)
  })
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

  // 0.3 → 0.5 here; Particles takes it to 0.9 (first formation) and 1 (first intro frame, data-scene-ready).
  useEffect(() => {
    let live = true
    sceneState.readiness = 0.3
    document.fonts.ready.then(() => {
      if (live) sceneState.readiness = Math.max(sceneState.readiness, 0.5) // a dust-only formation can beat the fonts
    })
    return () => {
      live = false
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
        <Particles />
        <CoverPlanes />
      </PerformanceMonitor>
    </Canvas>
  )
}
