'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { BallCollider, CuboidCollider, Physics, RigidBody, useRopeJoint, useSphericalJoint, type RapierRigidBody } from '@react-three/rapier'
import { createRef, type ReactNode, type RefObject, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { LANYARD_BOX, type LanyardProps } from './Lanyard'

const SEG = 0.3
const N = 6 // rope bodies between the fixed anchor and the card
const TOP = 2.6 // anchor sits above the visible top edge so the strap enters from outside
const Y_AXIS = new THREE.Vector3(0, 1, 0)
const HANG = new THREE.Vector3(0, 1.24, 0)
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
  const joints = useMemo(() => Array.from({ length: N }, () => createRef<RapierRigidBody>() as RefObject<RapierRigidBody>), [])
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
  const [rope, body, metal] = useMemo(() => {
    const css = getComputedStyle(document.documentElement)
    return ['--primary', '--card', '--muted-foreground'].map((v) => css.getPropertyValue(v).trim())
  }, [])
  const { camera } = useThree()
  const tmp = useMemo(() => [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], [])

  // Hooks cannot run in a loop, so the N+1 rope joints are spelled out (N = 6).
  useRopeJoint(anchor, joints[0], [[0, 0, 0], [0, 0, 0], SEG])
  useRopeJoint(joints[0], joints[1], [[0, 0, 0], [0, 0, 0], SEG])
  useRopeJoint(joints[1], joints[2], [[0, 0, 0], [0, 0, 0], SEG])
  useRopeJoint(joints[2], joints[3], [[0, 0, 0], [0, 0, 0], SEG])
  useRopeJoint(joints[3], joints[4], [[0, 0, 0], [0, 0, 0], SEG])
  useRopeJoint(joints[4], joints[5], [[0, 0, 0], [0, 0, 0], SEG])
  useSphericalJoint(joints[5], card, [[0, 0, 0], HANG.toArray()])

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
      ;[card, ...joints].forEach((r) => r.current?.wakeUp())
      card.current.setNextKinematicTranslation({ x: v.x - dragged.x, y: v.y - dragged.y, z: v.z - dragged.z })
    }
    const pts = [anchor, ...joints].map((r) => r.current?.translation())
    // Last segment ends at the card's hang ring, not its centre, so the band never crosses the face.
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
      m.scale.y = tmp[2].length() * 1.08 // slight overlap hides gaps at bends
      m.quaternion.setFromUnitVectors(Y_AXIS, tmp[2].normalize())
    })
  })

  return (
    <>
      <RigidBody ref={anchor} type="fixed" position={[0, TOP, 0]} />
      {joints.map((ref, i) => (
        // Slight x offset gives the idle sway something to settle out of.
        <RigidBody key={i} ref={ref} position={[0.03 * (i + 1), TOP - SEG * (i + 1), 0]} linearDamping={0.6} angularDamping={0.6}>
          <BallCollider args={[0.08]} density={20} />
        </RigidBody>
      ))}
      <RigidBody ref={card} colliders={false} position={[0.2, TOP - SEG * N - HANG.y, 0]} type={dragged ? 'kinematicPosition' : 'dynamic'} linearDamping={0.4} angularDamping={1.5}>
        <CuboidCollider args={[0.8, 1.125, 0.03]} density={0.3} />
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
          <RoundedBox args={[1.6, 2.25, 0.06]} radius={0.08}>
            <meshStandardMaterial color={body} roughness={0.6} />
          </RoundedBox>
          {/* RoundedBox UVs are in world units, not 0..1, so the face texture goes on its own plane. */}
          <mesh position={[0, 0, 0.031]}>
            <planeGeometry args={[1.5, 2.15]} />
            <meshStandardMaterial map={texture} roughness={0.5} />
          </mesh>
          {/* Metal clip on the card's top edge plus the ring the band threads through. */}
          <RoundedBox args={[0.3, 0.2, 0.1]} radius={0.03} position={[0, 1.13, 0]}>
            <meshStandardMaterial color={metal} metalness={0.8} roughness={0.35} />
          </RoundedBox>
          <mesh position={[0, 1.24, 0]}>
            <torusGeometry args={[0.07, 0.022, 12, 24]} />
            <meshStandardMaterial color={metal} metalness={0.8} roughness={0.35} />
          </mesh>
        </group>
      </RigidBody>
      {Array.from({ length: N + 1 }, (_, i) => (
        <mesh key={i} ref={(m) => void (segs.current[i] = m)}>
          <boxGeometry args={[0.12, 1, 0.015]} />
          <meshStandardMaterial color={rope} roughness={0.7} />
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
    <div ref={box} className={LANYARD_BOX}>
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
