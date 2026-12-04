'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'

const WORDS = ['Design', 'Build', 'Ship']
export const DURATION = 1700 // ms; DESIGN preloader_max is 2000

function markSeen() {
  try {
    sessionStorage.setItem('preloader-seen', '1')
  } catch {}
}

// Overlay only: page content is already in the HTML, so crawlers, no-JS and LCP are unaffected.
export function Preloader() {
  const t = useTranslations('preloader')
  const [progress, setProgress] = useState<number | null>(null) // null = not shown
  const closed = useRef(false)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    try {
      if (sessionStorage.getItem('preloader-seen')) return
    } catch {}
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / DURATION)
      if (closed.current) return
      setProgress(p)
      if (p < 1) raf = requestAnimationFrame(tick)
      else {
        markSeen()
        setProgress(null)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  if (progress === null) return null
  const word = WORDS[Math.min(WORDS.length - 1, Math.floor(progress * WORDS.length))]
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('loading')}
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-background p-6"
    >
      <button
        type="button"
        autoFocus
        onClick={() => {
          closed.current = true
          markSeen()
          setProgress(null)
        }}
        className="self-end rounded-pill px-4 py-2 text-label uppercase text-muted-foreground transition-colors duration-[160ms] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {t('skip')}
      </button>
      <p className="font-display text-hero text-gradient">{word}</p>
      <p className="self-end font-mono text-h2 tabular-nums" aria-hidden>
        {String(Math.round(progress * 100)).padStart(3, '0')}
      </p>
    </div>
  )
}
