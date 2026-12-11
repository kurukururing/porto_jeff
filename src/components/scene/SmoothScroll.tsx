'use client'

import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { useEffect } from 'react'

/** Lenis smooth scrolling, plus same-page hash links, Back/Forward and a pause while a dialog locks the page. */
export function SmoothScroll() {
  useEffect(() => {
    // stopInertiaOnNavigate: a click to another page cancels the easing, which would otherwise override Next's scroll to top
    const lenis = new Lenis({ autoRaf: true, stopInertiaOnNavigate: true })
    const onClick = (e: MouseEvent) => {
      const a = e.target instanceof Element ? e.target.closest('a[href]') : null
      if (lenis.isStopped || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !(a instanceof HTMLAnchorElement) || a.target === '_blank') return
      const url = new URL(a.href)
      const el = url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null
      if (url.origin !== location.origin || url.pathname !== location.pathname || !el) return
      e.preventDefault() // capture phase: next/link sees defaultPrevented and skips its own navigation
      // Lenis subtracts the target's scroll-margin-top (6rem on [id], globals.css): same landing as a native jump.
      lenis.scrollTo(el)
      history.pushState(null, '', url.hash)
    }
    // Back/Forward: drop an in-flight smooth scroll so the browser's scroll restoration wins.
    const onPop = () => {
      if (lenis.isStopped) return
      lenis.stop()
      lenis.start()
    }
    // Radix dialogs mark <body data-scroll-locked> while open
    const lock = new MutationObserver(() => (document.body.hasAttribute('data-scroll-locked') ? lenis.stop() : lenis.start()))
    document.addEventListener('click', onClick, true)
    addEventListener('popstate', onPop)
    lock.observe(document.body, { attributes: true, attributeFilter: ['data-scroll-locked'] })
    return () => {
      document.removeEventListener('click', onClick, true)
      removeEventListener('popstate', onPop)
      lock.disconnect()
      lenis.destroy()
    }
  }, [])
  return null
}
