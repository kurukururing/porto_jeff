'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { readScenes, type SceneSpec } from '@/lib/scene/dom'
import { computeScroll } from '@/lib/scene/scroll'
import { sceneState, setIndicator } from '@/lib/scene/store'

let shown: SceneSpec | undefined // scene behind the current indicator

function update() {
  const s = sceneState
  s.scroll = computeScroll(s.bounds, scrollY, innerHeight, s.maxScroll)
  const scene = s.scenes[s.scroll.active]
  const html = document.documentElement
  if (!scene) delete html.dataset.scene
  else if (html.dataset.scene !== scene.id) html.dataset.scene = scene.id
  if (scene === shown) return
  shown = scene
  const labelled = s.scenes.filter((x) => x.label)
  setIndicator(scene?.label ? { index: labelled.indexOf(scene) + 1, total: labelled.length, label: scene.label } : null)
}

function measure() {
  const s = sceneState
  s.scenes = readScenes()
  s.bounds = s.scenes.map(({ top, height }) => ({ top, height }))
  s.maxScroll = document.documentElement.scrollHeight - innerHeight
  update()
}

const starOf = (e: Event) => (e.target instanceof Element ? e.target.closest<HTMLElement>('[data-star]') : null)

/** Reads the DOM scenes, maps scroll to the active one and tracks pointer and star highlight. Renders nothing. */
export function Director() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  useEffect(() => measure(), [pathname, searchParams])

  useEffect(() => {
    let frame = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    const onScroll = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0
          update()
        })
    }
    const onResize = () => {
      clearTimeout(timer)
      timer = setTimeout(measure, 150)
    }
    const onMove = (e: PointerEvent) => Object.assign(sceneState.pointer, { x: e.clientX, y: e.clientY, inside: true })
    const onLeave = () => {
      sceneState.pointer.inside = false
    }
    const onOver = (e: Event) => {
      const star = starOf(e)
      if (star) sceneState.highlight = { cluster: Number(star.dataset.cluster), star: Number(star.dataset.index) }
    }
    const onOut = (e: Event) => {
      if (starOf(e)) sceneState.highlight = { cluster: -1, star: -1 }
    }
    const ro = new ResizeObserver(() => measure())
    ro.observe(document.body)
    document.fonts.ready.then(() => measure())
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onResize)
    addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('pointerover', onOver)
    document.addEventListener('focusin', onOver)
    document.addEventListener('pointerout', onOut)
    document.addEventListener('focusout', onOut)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onResize)
      removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('focusin', onOver)
      document.removeEventListener('pointerout', onOut)
      document.removeEventListener('focusout', onOut)
    }
  }, [])

  return null
}
