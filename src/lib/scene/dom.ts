import { hash } from './rng'

export type Box = { x: number; y: number; w: number; h: number } // document px; x = centre − clientWidth/2, y = centre from the document top
export type AnchorSpec =
  | { kind: 'portrait'; el: HTMLElement; box: Box; src: string; text: string; font: string }
  | { kind: 'image'; el: HTMLElement; box: Box; src: string }
  | { kind: 'text'; el: HTMLElement; box: Box; text: string; font: string }
  | { kind: 'stars'; el: HTMLElement; box: Box; stars: { x: number; y: number; cluster: number; index: number }[] } // box-local px
  | { kind: 'path'; el: HTMLElement; box: Box; nodes: { x: number; y: number }[] } // box-local px
  | { kind: 'frames'; el: HTMLElement; box: Box; rects: { x: number; y: number; w: number; h: number }[] } // box-local px
  | { kind: 'covers'; el: HTMLElement; items: { src: string; center: number }[] } // center = document y
export type SceneSpec = { id: string; label: string | null; top: number; height: number; anchors: AnchorSpec[]; key: string }

/** Canvas font shorthand of an element, so particle text matches its CSS font. */
export function fontOf(el: Element): string {
  const s = getComputedStyle(el)
  return `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`
}

// Rendered elements only: after a client navigation the router keeps the previous page mounted as display:none
// (<Activity>), and a display:none anchor has no box to build from.
const all = (root: ParentNode, sel: string) => [...root.querySelectorAll<HTMLElement>(sel)].filter((el) => el.getClientRects().length > 0)

// Values are rounded to whole px: document y adds a fractional scrollY, and the key must not churn on float noise.
const centre = (el: Element) => {
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: Math.round(r.width), h: Math.round(r.height) }
}

function anchorOf(a: HTMLElement, scene: HTMLElement): AnchorSpec | null {
  const c = centre(a)
  // clientWidth, not innerWidth: the fixed canvas excludes a classic scrollbar
  const box = { x: Math.round(c.x - document.documentElement.clientWidth / 2), y: Math.round(c.y + scrollY), w: c.w, h: c.h }
  // box-local px: formations put the origin at the box centre
  const local = (el: Element) => {
    const o = centre(el)
    return { x: Math.round(o.x - c.x), y: Math.round(o.y - c.y), w: o.w, h: o.h }
  }
  const d = a.dataset
  switch (d.anchor) {
    case 'portrait':
      return { kind: 'portrait', el: a, box, src: d.src ?? '', text: d.text ?? '', font: fontOf(a) }
    case 'image':
      return { kind: 'image', el: a, box, src: d.src ?? '' }
    case 'text':
      return { kind: 'text', el: a, box, text: d.text ?? '', font: fontOf(a) }
    case 'stars': // the star chips sit beside the empty anchor box, anywhere in the same scene
      return {
        kind: 'stars',
        el: a,
        box,
        stars: all(scene, '[data-star][data-x][data-y][data-cluster][data-index]').map(({ dataset: s }) => ({
          x: (Number(s.x) - 0.5) * box.w,
          y: (Number(s.y) - 0.5) * box.h,
          cluster: Number(s.cluster),
          index: Number(s.index),
        })),
      }
    case 'path':
      return { kind: 'path', el: a, box, nodes: all(a, '[data-node]').map(local).map(({ x, y }) => ({ x, y })) }
    case 'frames':
      return { kind: 'frames', el: a, box, rects: all(a, '[data-frame]').map(local) }
    case 'covers':
      return { kind: 'covers', el: a, items: all(a, '[data-step][data-cover]').map((s) => ({ src: s.dataset.cover ?? '', center: Math.round(centre(s).y + scrollY) })) }
  }
  return null
}

/** Scenes in DOM order. Reads only inside `root` (body): <html data-scene> marks the active scene, not a scene. */
export function readScenes(root: ParentNode = document.body): SceneSpec[] {
  return all(root, '[data-scene]').map((el) => {
    const r = el.getBoundingClientRect()
    const anchors = all(el, '[data-anchor]').flatMap((a) => anchorOf(a, el) ?? [])
    const top = Math.round(r.top + scrollY)
    const height = Math.round(r.height)
    // `el` is a DOM node; covers live in world space, so their document `center` never changes the formation.
    // top/height: every doc formation carries dust over its section rect.
    const json = JSON.stringify({ top, height, anchors }, (k, v) => (k === 'el' || k === 'center' ? undefined : v))
    return {
      id: el.dataset.scene ?? '',
      label: el.dataset.label ?? null,
      top,
      height,
      anchors,
      // innerHeight is left out on purpose: a mobile toolbar showing or hiding must not trigger a rebuild.
      key: String(hash(json) + innerWidth),
    }
  })
}

/** The project fly-through: the first covers anchor and the index of its scene, or null. */
export function coversOf(scenes: SceneSpec[]): { scene: number; anchor: Extract<AnchorSpec, { kind: 'covers' }> } | null {
  for (let i = 0; i < scenes.length; i++) {
    const anchor = scenes[i].anchors.find((a) => a.kind === 'covers')
    if (anchor) return { scene: i, anchor }
  }
  return null
}
