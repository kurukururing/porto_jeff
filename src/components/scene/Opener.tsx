'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { openerStep } from '@/lib/scene/opener'
import { sceneState } from '@/lib/scene/store'

const FADE_MS = 300

function seen(): boolean {
  try {
    return !!sessionStorage.getItem('preloader-seen')
  } catch {
    return true
  }
}

/** Counter overlay over the gathering stars; closes on readiness, the 3 s cap, Skip or Esc. */
export function Opener() {
  const t = useTranslations('preloader')
  // Only mounted after hydration (immersive flag), so reading storage here is safe.
  const [phase, setPhase] = useState<'open' | 'closing' | 'gone'>(() => (seen() ? 'gone' : 'open'))
  const countRef = useRef<HTMLParagraphElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const [opener] = useState(() => (typeof document === 'undefined' ? null : document.activeElement)) // before autoFocus moves it

  const close = () => {
    try {
      sessionStorage.setItem('preloader-seen', '1')
    } catch {}
    document.documentElement.removeAttribute('data-opening')
    setPhase((p) => (p === 'open' ? 'closing' : p))
  }

  useEffect(() => {
    if (phase !== 'open') return
    document.documentElement.setAttribute('data-opening', '')
    // aria-modal alone doesn't stop the page behind: make every other body child inert while open
    const inerted = [...document.body.children].filter((el) => el !== dialogRef.current && !el.hasAttribute('inert') && el.tagName !== 'SCRIPT')
    inerted.forEach((el) => el.setAttribute('inert', ''))
    const start = performance.now()
    let shown = 0
    let raf = 0
    const tick = (now: number) => {
      const s = openerStep(shown, sceneState.readiness, now - start)
      shown = s.shown
      if (countRef.current) countRef.current.textContent = String(Math.round(shown * 100)).padStart(3, '0')
      if (s.done) close()
      else raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKey)
      document.documentElement.removeAttribute('data-opening')
      inerted.forEach((el) => el.removeAttribute('inert'))
      if (opener instanceof HTMLElement && opener !== document.body && opener.isConnected) opener.focus()
    }
  }, [phase, opener])

  useEffect(() => {
    if (phase !== 'closing') return
    const id = setTimeout(() => setPhase('gone'), FADE_MS)
    return () => clearTimeout(id)
  }, [phase])

  if (phase === 'gone') return null
  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={t('loading')}
      className={`fixed inset-0 z-[100] flex flex-col justify-between bg-background p-6 transition-opacity duration-300 ${phase === 'closing' ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
    >
      <button
        type="button"
        autoFocus
        onClick={close}
        className="self-end rounded-pill px-4 py-2 text-label uppercase text-muted-foreground transition-colors duration-[160ms] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {t('skip')}
      </button>
      <p ref={countRef} data-testid="opener-count" aria-hidden className="self-end font-mono text-h2 tabular-nums">
        000
      </p>
    </div>
  )
}
