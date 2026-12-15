'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { ShaderMaterial } from 'three'
import { cameraBase } from '@/lib/scene/budget'
import { rng } from '@/lib/scene/rng'

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSize;
  attribute float aAlpha;
  attribute float aSeed;
  varying float vAlpha;
  void main() {
    vAlpha = aAlpha * (0.75 + 0.25 * sin(uTime + aSeed));
    gl_PointSize = aSize * uPixelRatio;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  varying float vAlpha;
  void main() {
    if (length(gl_PointCoord - 0.5) > 0.5) discard;
    gl_FragColor = vec4(0.949, 0.945, 0.933, vAlpha); // #F2F1EE, sRGB as is
  }
`

function stars() {
  const r = rng(1)
  const n = innerWidth < 768 ? 1500 : 3000
  const base = cameraBase(innerHeight)
  // x, y spread grows with distance to the camera, so every depth fills the frustum instead of piling up at the centre
  // per axis: the frustum is vw × vh at the base distance, so each slice fills the screen ×1.2 whatever the aspect
  const sx = (1.2 * innerWidth) / 2 / base
  const sy = (1.2 * innerHeight) / 2 / base
  const position = new Float32Array(n * 3)
  const size = new Float32Array(n)
  const alpha = new Float32Array(n)
  const seed = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const z = -40_000 + r() * (base - 200 + 40_000)
    position[i * 3] = (r() * 2 - 1) * sx * (base - z)
    position[i * 3 + 1] = (r() * 2 - 1) * sy * (base - z)
    position[i * 3 + 2] = z
    size[i] = 1 + r() * 1.2
    alpha[i] = 0.35 + r() * 0.55
    seed[i] = r() * Math.PI * 2
  }
  return { position, size, alpha, seed, uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 } } }
}

/** Twinkling starfield behind the page, from just in front of the page plane to far away. */
export function BackgroundStars() {
  const material = useRef<ShaderMaterial>(null)
  const s = useMemo(() => stars(), [])
  useFrame(({ clock, viewport }) => {
    const u = material.current!.uniforms
    u.uTime.value = clock.elapsedTime
    u.uPixelRatio.value = viewport.dpr // sizes are CSS px
  })
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[s.position, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[s.size, 1]} />
        <bufferAttribute attach="attributes-aAlpha" args={[s.alpha, 1]} />
        <bufferAttribute attach="attributes-aSeed" args={[s.seed, 1]} />
      </bufferGeometry>
      <shaderMaterial ref={material} uniforms={s.uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent depthWrite={false} />
    </points>
  )
}
