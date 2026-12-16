'use client'

import { addAfterEffect, useFrame, useThree, type RootState } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial, Vector2, Vector3 } from 'three'
import { buildFormation, introFormation, type Formation } from '@/lib/scene/build'
import { cameraBase } from '@/lib/scene/budget'
import type { SceneSpec } from '@/lib/scene/dom'
import { hash, rng } from '@/lib/scene/rng'
import { computeScroll, stepCursor } from '@/lib/scene/scroll'
import { sceneState } from '@/lib/scene/store'
import { fragmentShader, vertexShader } from './shaders'

const INTRO_MS = 1600
const FORMED_MS = 600 // a held scene's image anchors count as formed after this long
const TILT = (8 * Math.PI) / 180
const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2) // in-out quad
const frame = () => new Promise(requestAnimationFrame)

type Built = { key: string; f: Formation }

/** Builds the per-frame driver. Everything lives in this closure; the effect owning it disposes it. */
function engine(parent: RootState['scene']) {
  const n = sceneState.count // set by Scene's onCreated, which runs before any passive effect
  const geo = new BufferGeometry()
  const attr = (name: string, size: number) => {
    const a = new BufferAttribute(new Float32Array(n * size), size)
    geo.setAttribute(name, a)
    return a
  }
  const from = { pos: attr('aFrom', 3), col: attr('aColFrom', 4), meta: attr('aMetaFrom', 1) }
  const to = { pos: attr('aTo', 3), col: attr('aColTo', 4), meta: attr('aMetaTo', 1) }
  const seed = attr('aSeed', 1)
  const r = rng(7)
  for (let i = 0; i < n; i++) seed.array[i] = r()
  geo.setDrawRange(0, 0) // nothing to draw until a formation is uploaded

  const u = {
    uT: { value: 0 }, uTime: { value: 0 }, uScroll: { value: 0 }, uView: { value: new Vector2() }, uCamZ: { value: 0 }, uBase: { value: 0 },
    uFromDoc: { value: 0 }, uToDoc: { value: 0 }, uFromKind: { value: 0 }, uToKind: { value: 0 },
    uPointer: { value: new Vector3() }, uTilt: { value: new Vector2() }, uPivot: { value: new Vector3() },
    uHi: { value: new Vector2(-1, -1) }, uPath: { value: 1 }, uPixelRatio: { value: 1 }, uAlpha: { value: 1 },
  }
  const material = new ShaderMaterial({ uniforms: u, vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: AdditiveBlending })
  const points = new Points(geo, material)
  points.frustumCulled = false
  parent.add(points)

  const built = new Map<string, Built>() // scene id → formation
  let scenes: SceneSpec[] | null = null
  let gen = 0 // bumps on every rebuild; a stale rebuild stops at its next await
  let shown: [Formation | null, Formation | null] = [null, null]
  let introAt: number | null = null // ms; the intro pair owns uT until INTRO_MS after this
  let introDone = false
  const aim = new Vector2()
  let stopReady: (() => void) | undefined
  let live = true
  let nodeYs: number[] = [] // document y of each experience node, cached per measured scene list
  // Image anchors of the held scene get data-formed once it has held FORMED_MS; same id, key and elements keep it.
  let hold = { scene: undefined as SceneSpec | undefined, sig: '', els: [] as HTMLElement[], at: 0, set: false }
  const unform = () => hold.els.forEach((el) => el.removeAttribute('data-formed'))

  const upload = (a: Formation, b: Formation) => {
    const put = (side: typeof from, f: Formation) => {
      side.pos.array.set(f.pos)
      side.col.array.set(f.col)
      side.meta.array.set(f.meta)
      for (const x of Object.values(side)) x.needsUpdate = true
    }
    if (shown[0] !== a) put(from, a)
    if (shown[1] !== b) put(to, b)
    shown = [a, b]
    u.uFromDoc.value = +a.doc
    u.uToDoc.value = +b.doc
    u.uFromKind.value = a.kind
    u.uToKind.value = b.kind
    geo.setDrawRange(0, n)
  }

  // Only scenes whose key changed; the active one first, the rest one per frame.
  async function rebuild(list: SceneSpec[], view: { w: number; h: number }) {
    const g = ++gen
    for (const id of built.keys()) {
      if (list.some((s) => s.id === id)) continue
      built.delete(id)
      delete sceneState.built[id]
    }
    const active = list[sceneState.scroll.active]
    const todo = list.filter((s) => built.get(s.id)?.key !== s.key).sort((a, b) => +(b === active) - +(a === active))
    for (const [i, s] of todo.entries()) {
      if (i) await frame()
      if (g !== gen || !live) return
      let f
      try {
        f = await buildFormation(s, n, view, rng(hash(s.id + s.key)))
      } catch (e) {
        console.error('[scene] formation failed', s.id, e)
        // dust-only needs no I/O, so a failed scene never stalls the intro or the scroll pairs
        f = await buildFormation({ ...s, anchors: [] }, n, view, rng(hash(s.id + s.key)))
      }
      if (g !== gen || !live) return
      built.set(s.id, { key: s.key, f })
      if (s.anchors.some((a) => a.kind === 'covers')) sceneState.coverView = view
      sceneState.built[s.id] = s.key
    }
  }

  function tick({ clock, size, viewport }: RootState) {
    const S = sceneState
    const vw = size.width
    const vh = size.height
    const s = (S.scroll = computeScroll(S.bounds, scrollY, innerHeight, S.maxScroll)) // before rebuild: it orders by active
    if (S.scenes !== scenes) {
      scenes = S.scenes
      const path = scenes.flatMap((sc) => sc.anchors).find((a) => a.kind === 'path')
      nodeYs = path?.kind === 'path' ? path.nodes.map((nd) => path.box.y + nd.y) : []
      void rebuild(scenes, { w: vw, h: vh })
    }

    // a built formation counts only for the scene's current key (same id, new project => keep the old pair until rebuilt)
    const target = (k: number) => {
      const sc = S.scenes[k]
      const b = sc && built.get(sc.id)
      return b && b.key === sc.key ? b.f : undefined
    }
    const current = target(s.active)

    if (introAt === null && current) {
      introAt = performance.now()
      upload(introFormation(n, { w: vw, h: vh }, rng(3)), current)
      S.readiness = Math.max(S.readiness, 0.9)
      stopReady = addAfterEffect(() => {
        stopReady?.()
        stopReady = undefined
        if (!live || !document.documentElement.hasAttribute('data-immersive')) return // context-loss fallback already left
        S.readiness = 1
        document.documentElement.setAttribute('data-scene-ready', '')
      })
    }
    if (introAt !== null && !introDone) {
      const k = Math.min(1, (performance.now() - introAt) / INTRO_MS)
      u.uT.value = ease(k)
      introDone = k >= 1
    } else if (introDone) {
      const a = target(s.from)
      const b = target(s.to)
      if (a && b) {
        if (shown[0] !== a || shown[1] !== b) upload(a, b)
        u.uT.value = s.t
      } // else: keep the old pair (and its progress) until both are built
    }

    const held = introDone && s.from === s.to ? S.scenes[s.from] : undefined
    const ok = held && built.get(held.id)?.key === held.key && shown[1] === built.get(held.id)?.f
    const cur = ok ? held : undefined
    if (cur !== hold.scene) {
      // the scene object changed (or the hold began/ended): only then build the signature, so steady frames allocate nothing
      const sig = cur ? cur.id + '|' + cur.key : ''
      const els = cur ? cur.anchors.flatMap((a) => (a.kind === 'image' ? [a.el] : [])) : []
      if (sig !== hold.sig || els.length !== hold.els.length || els.some((el, i) => el !== hold.els[i])) {
        unform()
        hold = { scene: cur, sig, els, at: performance.now(), set: false }
      } else hold.scene = cur
    } else if (cur && !hold.set && performance.now() - hold.at >= FORMED_MS) {
      hold.set = true
      hold.els.forEach((el) => el.setAttribute('data-formed', ''))
    }

    const p = S.pointer
    const pt = u.uPointer.value
    pt.set(p.x - vw / 2, vh / 2 - p.y, pt.z + ((p.inside ? 1 : 0) - pt.z) * 0.1)

    const base = cameraBase(innerHeight)
    const portrait = S.scenes[s.active]?.anchors.find((a) => a.kind === 'portrait')
    const tilt = u.uTilt.value
    if (portrait) {
      u.uPivot.value.set(portrait.box.x, scrollY + vh / 2 - portrait.box.y, S.camZ - base)
      tilt.lerp(aim.set(-(p.y / vh - 0.5), p.x / vw - 0.5).multiplyScalar(2 * TILT), 0.1)
    } else tilt.multiplyScalar(0.9)

    // same scale as pathPoints meta: node k sits at s = k / (m - 1)
    u.uPath.value = S.path = nodeYs.length > 1 ? stepCursor(nodeYs, scrollY, vh) / (nodeYs.length - 1) : 1
    u.uHi.value.set(S.highlight.cluster, S.highlight.star)
    u.uTime.value = clock.elapsedTime
    u.uScroll.value = scrollY
    u.uView.value.set(vw, vh)
    u.uCamZ.value = S.camZ
    u.uBase.value = base
    u.uPixelRatio.value = viewport.dpr
  }

  return {
    tick,
    dispose() {
      live = false
      gen++
      stopReady?.()
      unform()
      for (const id of built.keys()) delete sceneState.built[id]
      parent.remove(points)
      geo.dispose()
      material.dispose()
    },
  }
}

/** One THREE.Points that morphs between DOM-anchored scene formations as the page scrolls. */
export function Particles() {
  const parent = useThree((s) => s.scene)
  const driver = useRef<ReturnType<typeof engine> | null>(null)
  useEffect(() => {
    const e = engine(parent)
    driver.current = e
    return () => {
      driver.current = null
      e.dispose()
    }
  }, [parent])
  useFrame((state) => driver.current?.tick(state))
  return null
}
