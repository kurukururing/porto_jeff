'use client'

import { useState } from 'react'
import { useReducedMotion } from '@/lib/use-reduced-motion'

export type RevealLabels = { caption: string; slider: string; showCode: string; showUi: string }

const CODE = `export function Card({ title }) {
  return (
    <article className="card">
      <h3>{title}</h3>
      <button>Open</button>
    </article>
  )
}`

const clamp = (n: number) => Math.min(100, Math.max(0, n))

// Both layers are decorative (aria-hidden); the slider + caption carry the meaning once.
export function UiCodeReveal({ labels }: { labels: RevealLabels }) {
  const reduced = useReducedMotion()
  const [pos, setPos] = useState(30)
  const [y, setY] = useState(50)
  const [showCode, setShowCode] = useState(false)
  const mask = `radial-gradient(circle ${showCode ? '2000px' : '110px'} at ${pos}% ${y}%, #000 98%, transparent 100%)`
  return (
    <figure data-testid="ui-code-reveal" data-view={showCode ? 'code' : 'ui'} className="mt-12">
      <div
        role="slider"
        tabIndex={0}
        aria-label={labels.slider}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pos}
        onKeyDown={(e) => {
          const d = e.key === 'ArrowRight' ? 10 : e.key === 'ArrowLeft' ? -10 : 0
          if (!d) return
          e.preventDefault()
          setPos((p) => clamp(p + d))
        }}
        onPointerMove={(e) => {
          if (reduced || e.pointerType === 'touch') return
          const r = e.currentTarget.getBoundingClientRect()
          setPos(clamp(((e.clientX - r.left) / r.width) * 100))
          setY(clamp(((e.clientY - r.top) / r.height) * 100))
        }}
        className="relative h-56 overflow-hidden rounded-card border border-border bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <div aria-hidden className="absolute inset-0 grid place-items-center">
          <div className="w-52 rounded-card border border-border bg-secondary p-4">
            <p className="font-heading text-xl">Title</p>
            <span className="mt-3 inline-block rounded-pill bg-primary px-4 py-1 text-sm text-primary-foreground">Open</span>
          </div>
        </div>
        <pre
          aria-hidden
          style={{ maskImage: mask, WebkitMaskImage: mask }}
          className="absolute inset-0 overflow-hidden bg-background p-4 font-mono text-sm text-brand-text"
        >
          {CODE}
        </pre>
      </div>
      <figcaption className="mt-3 flex items-center justify-between gap-4 text-sm text-muted-foreground">
        <span>{labels.caption}</span>
        <button
          type="button"
          aria-pressed={showCode}
          onClick={() => setShowCode((v) => !v)}
          className="rounded-pill border border-border px-4 py-2 text-foreground"
        >
          {showCode ? labels.showUi : labels.showCode}
        </button>
      </figcaption>
    </figure>
  )
}
