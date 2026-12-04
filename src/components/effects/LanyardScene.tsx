'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { BallCollider, Physics, RigidBody, useRopeJoint, useSphericalJoint, type RapierRigidBody } from '@react-three/rapier'
import { type ReactNode, type RefObject, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import type { LanyardProps } from './Lanyard'

const SEG = 0.6
const Y_AXIS = new THREE.Vector3(0, 1, 0)
const HANG = new THREE.Vector3(0, 1.2, 0)
const quat = new THREE.Quaternion()

function cardTexture(name: string, roles: string[], photoUrl: string | null) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 720
  const ctx = canvas.getContext('2d')!
  const css = getComputedStyle(document.documentElement)
  const c = (v: string) => css.getPropertyValue(v).trim()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const draw = (photo?: HTMLImageElement) => {
    ctx.fillStyle = c('--card')
    ctx.fillRect(0, 0, 512, 720)
    ctx.fillStyle = c('--secondary')
    ctx.fillRect(40, 70, 432, 360)
    if (photo) {
      const s = Math.max(432 / photo.width, 360 / photo.height)
      ctx.save()
      ctx.beginPath()
      ctx.rect(40, 70, 432, 360)
      ctx.clip()
      ctx.drawImage(photo, 256 - (photo.width * s) / 2, 250 - (photo.height * s) / 2, photo.width * s, photo.height * s)
      ctx.restore()
    }
    // Hand-made initials mark.
    ctx.fillStyle = c('--primary')
    ctx.beginPath()
    ctx.roundRect(40, 20, 96, 36, 10)
    ctx.fill()
    ctx.fillStyle = c('--primary-foreground')
    ctx.font = 'italic 24px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.fillText(name.split(/\s+/).map((w) => w[0]).slice(0, 2).join(''), 88, 46)
    ctx.textAlign = 'left'
    ctx.fillStyle = c('--foreground')
    ctx.font = 'italic 44px Georgia, serif'
    ctx.fillText(name.split(' ').slice(0, 2).join(' '), 40, 500, 432)
    ctx.fillStyle = c('--muted-foreground')
    ctx.font = '22px monospace'
    roles.forEach((r, i) => ctx.fillText(r.toUpperCase(), 40, 550 + i * 32, 432))
    texture.needsUpdate = true
  }
  draw()
  if (photoUrl) {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => !texture.userData.disposed && draw(img)
    img.src = photoUrl
  }
  return texture
}

function Band({ props }: { props: LanyardProps }) {
  const anchor = useRef<RapierRigidBody>(null!)
  const j0 = useRef<RapierRigidBody>(null!)
  const j1 = useRef<RapierRigidBody>(null!)
  const j2 = useRef<RapierRigidBody>(null!)
  const card = useRef<RapierRigidBody>(null!)
  const segs = useRef<(THREE.Mesh | null)[]>([])
  const [dragged, setDragged] = useState<THREE.Vector3 | false>(false)
  const { name, photoUrl } = props
  const rolesKey = props.roles.join('|')
  const texture = useMemo(() => cardTexture(name, rolesKey.split('|'), photoUrl), [name, rolesKey, photoUrl])
  useEffect(() => () => {
    texture.userData.disposed = true
    texture.dispose()
  }, [texture])
  const [rope, body] = useMemo(() => {
    const css = getComputedStyle(document.documentElement)
    return [css.getPropertyValue('--primary').trim(), css.getPropertyValue('--card').trim()]
  }, [])
  const { camera } = useThree()
  const tmp = useMemo(() => [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], [])

  useRopeJoint(anchor, j0, [[0, 0, 0], [0, 0, 0], SEG])
  useRopeJoint(j0, j1, [[0, 0, 0], [0, 0, 0], SEG])
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], SEG])
  useSphericalJoint(j2, card, [[0, 0, 0], HANG.toArray()])

  useEffect(() => {
    document.body.style.cursor = dragged ? 'grabbing' : ''
    return () => void (document.body.style.cursor = '')
  }, [dragged])

  useFrame((state) => {
    const [v, dir] = tmp
    if (dragged && card.current) {
      v.set(state.pointer.x, state.pointer.y, 0.5).unproject(camera)
      dir.copy(v).sub(camera.position).normalize()
      v.add(dir.multiplyScalar(camera.position.length()))
      ;[card, j0, j1, j2].forEach((r) => r.current?.wakeUp())
      card.current.setNextKinematicTranslation({ x: v.x - dragged.x, y: v.y - dragged.y, z: v.z - dragged.z })
    }
    const pts = [anchor, j0, j1, j2].map((r) => r.current?.translation())
    // Last segment ends at the card's hang point (top edge), not its centre, so the band never crosses the face.
    if (card.current) {
      const t = card.current.translation()
      const r = card.current.rotation()
      const top = HANG.clone().applyQuaternion(quat.set(r.x, r.y, r.z, r.w))
      pts.push({ x: t.x + top.x, y: t.y + top.y, z: t.z + top.z })
    }
    segs.current.forEach((m, i) => {
      const a = pts[i]
      const b = pts[i + 1]
      if (!m || !a || !b) return
      tmp[0].set(a.x, a.y, a.z)
      tmp[1].set(b.x, b.y, b.z)
      tmp[2].copy(tmp[1]).sub(tmp[0])
      m.position.copy(tmp[0]).addScaledVector(tmp[2], 0.5)
      m.scale.y = tmp[2].length()
      m.quaternion.setFromUnitVectors(Y_AXIS, tmp[2].normalize())
    })
  })

  return (
    <>
      <RigidBody ref={anchor} type="fixed" position={[0, 2.8, 0]} />
      <RigidBody ref={j0} position={[0.4, 2.8 - SEG, 0]} linearDamping={2} angularDamping={2}>
        <BallCollider args={[0.05]} />
      </RigidBody>
      <RigidBody ref={j1} position={[0.8, 2.8 - SEG * 2, 0]} linearDamping={2} angularDamping={2}>
        <BallCollider args={[0.05]} />
      </RigidBody>
      <RigidBody ref={j2} position={[1.2, 2.8 - SEG * 3, 0]} linearDamping={2} angularDamping={2}>
        <BallCollider args={[0.05]} />
      </RigidBody>
      <RigidBody ref={card} position={[1.8, 2.8 - SEG * 3 - 1.2, 0]} type={dragged ? 'kinematicPosition' : 'dynamic'} linearDamping={1.5} angularDamping={1.5}>
        <group
          onPointerDown={(e) => {
            ;(e.target as Element).setPointerCapture(e.pointerId)
            setDragged(new THREE.Vector3().copy(e.point).sub(new THREE.Vector3().copy(card.current!.translation() as THREE.Vector3)))
          }}
          onPointerCancel={() => setDragged(false)}
          onLostPointerCapture={() => setDragged(false)}
          onPointerUp={(e) => {
            ;(e.target as Element).releasePointerCapture(e.pointerId)
            setDragged(false)
          }}
        >
          <RoundedBox
            args={[1.6, 2.25, 0.06]}
            radius={0.08}
          >
            <meshStandardMaterial color={body} roughness={0.6} />
          </RoundedBox>
          {/* RoundedBox UVs are in world units, not 0..1, so the face texture goes on its own plane. */}
          <mesh position={[0, 0, 0.031]}>
            <planeGeometry args={[1.5, 2.15]} />
            <meshStandardMaterial map={texture} roughness={0.5} />
          </mesh>
        </group>
      </RigidBody>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} ref={(m) => void (segs.current[i] = m)}>
          <cylinderGeometry args={[0.04, 0.04, 1, 8]} />
          <meshStandardMaterial color={rope} />
        </mesh>
      ))}
    </>
  )
}

// Only render frames while the hero is on screen and the tab is visible.
function useActive(ref: RefObject<HTMLElement | null>) {
  const [inView, setInView] = useState(true)
  const [tabVisible, setTabVisible] = useState(true)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting))
    if (ref.current) io.observe(ref.current)
    const onVis = () => setTabVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [ref])
  return inView && tabVisible
}

export default function LanyardScene({ fallback, ...props }: LanyardProps & { fallback: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const active = useActive(box)
  const [ready, setReady] = useState(false)
  return (
    <div ref={box} className="relative h-[28rem] w-full">
      {!ready && <div className="absolute inset-0">{fallback}</div>}
      <Canvas
        dpr={[1, 2]}
        frameloop={active ? 'always' : 'never'}
        camera={{ position: [0, 0, 10], fov: 25 }}
        onCreated={({ gl }) => {
          // Vertical swipes must still scroll the page.
          gl.domElement.style.touchAction = 'pan-y'
          gl.domElement.setAttribute('aria-hidden', 'true')
          setReady(true)
        }}
      >
        <ambientLight intensity={Math.PI} />
        <directionalLight position={[2, 4, 6]} intensity={2} />
        <Physics gravity={[0, -30, 0]} paused={!active}>
          <Band props={props} />
        </Physics>
      </Canvas>
    </div>
  )
}
