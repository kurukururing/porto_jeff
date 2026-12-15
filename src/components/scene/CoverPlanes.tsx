'use client'

import { useFrame, useThree, type RootState } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Group, MathUtils, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, TextureLoader } from 'three'
import { cameraBase } from '@/lib/scene/budget'
import { contain, coverLayout } from '@/lib/scene/build'
import { coversOf, type SceneSpec } from '@/lib/scene/dom'
import { sampleUrl } from '@/lib/scene/raster'
import { sceneState } from '@/lib/scene/store'

type Plane = { mesh: Mesh; mat: MeshBasicMaterial; i: number; ready: boolean }

/** Sharp textured planes over the particle covers; each fades in only while the camera sits at its cover. */
function planes(parent: RootState['scene']) {
  const group = new Group()
  parent.add(group)
  const geo = new PlaneGeometry(1, 1)
  const loader = new TextureLoader()
  let list: Plane[] = []
  let scenes: SceneSpec[] | null = null
  let view: typeof sceneState.coverView = null
  let sig = ''
  let scene = -1 // index of the projects scene
  let D = 0

  const clear = () => {
    for (const p of list) {
      group.remove(p.mesh)
      p.mat.map?.dispose()
      p.mat.dispose()
    }
    list = []
  }

  function setup(items: { src: string }[], v: { w: number; h: number }) {
    clear()
    const L = coverLayout(v)
    for (const [i, { src }] of items.entries()) {
      if (!src) continue // no cover: the particle frame stays
      const mat = new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, opacity: 0 })
      const mesh = new Mesh(geo, mat)
      mesh.renderOrder = 1
      mesh.visible = false
      mesh.position.set(L.x, L.y, -i * L.D + 2)
      mesh.scale.set(L.w, L.h, 1)
      const p: Plane = { mesh, mat, i, ready: false }
      // A failed load only warns: the plane stays hidden and the particle cover shows instead.
      loader.load(
        sampleUrl(src, 1080),
        (tex) => {
          if (!list.includes(p)) return void tex.dispose() // the list changed while loading
          tex.colorSpace = SRGBColorSpace
          mat.map = tex
          mat.needsUpdate = true
          const c = contain(tex.image as HTMLImageElement, L.w, L.h) // same fit as the particle cover
          mesh.scale.set(c.w, c.h, 1)
          p.ready = true
        },
        undefined,
        () => console.warn('[scene] cover texture fallback', src),
      )
      group.add(mesh)
      list.push(p)
    }
  }

  function tick() {
    const S = sceneState
    if (S.scenes !== scenes || S.coverView !== view) {
      scenes = S.scenes
      view = S.coverView
      const c = coversOf(scenes)
      scene = c?.scene ?? -1
      const next = c && view ? `${view.w}x${view.h}\n${c.anchor.items.map((i) => i.src).join('\n')}` : ''
      if (next !== sig) {
        sig = next
        if (c && view) setup(c.anchor.items, view)
        else clear()
      }
      D = view ? coverLayout(view).D : 0
    }
    const on = S.scroll.active === scene
    const base = cameraBase(innerHeight)
    for (const p of list) {
      const o = on && p.ready ? 1 - MathUtils.smoothstep(Math.abs(S.camZ - (base - p.i * D)), 0.08 * D, 0.45 * D) : 0
      p.mat.opacity = o
      p.mesh.visible = o > 0
    }
  }

  return {
    tick,
    dispose() {
      clear()
      parent.remove(group)
      geo.dispose()
    },
  }
}

export function CoverPlanes() {
  const parent = useThree((s) => s.scene)
  const driver = useRef<ReturnType<typeof planes> | null>(null)
  useEffect(() => {
    const d = planes(parent)
    driver.current = d
    return () => {
      driver.current = null
      d.dispose()
    }
  }, [parent])
  useFrame(() => driver.current?.tick())
  return null
}
