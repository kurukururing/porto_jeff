'use client'

import { useEffect } from 'react'

// Immersive = motion allowed and WebGL2 available. Self-contained: it is also inlined as a string below.
function flag() {
  try {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const g = document.createElement('canvas').getContext('webgl2')
      if (g) {
        document.documentElement.setAttribute('data-immersive', '')
        g.getExtension('WEBGL_lose_context')?.loseContext()
      }
    }
  } catch {}
}
const FLAG = `(${flag})()`

// text/javascript on the server so it runs while <head> is parsed, before first paint; text/plain on the client so React does not warn about rendering a script.
export function ImmersiveFlag() {
  // A hard-loaded 404 is served as Next's bare error shell and rendered on the client, so the inline script never runs: check once here instead.
  useEffect(() => {
    if (!document.documentElement.hasAttribute('data-immersive')) flag()
  }, [])
  return <script type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: FLAG }} />
}
