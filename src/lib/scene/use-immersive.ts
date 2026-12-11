import { useSyncExternalStore } from 'react'

const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-immersive'] })
  return () => mo.disconnect()
}

/** True while <html data-immersive> is set (pre-paint WebGL2 + motion check, see ImmersiveFlag). */
export function useImmersive(): boolean {
  return useSyncExternalStore(subscribe, () => document.documentElement.hasAttribute('data-immersive'), () => false)
}

/** Drops back to the plain HTML page (e.g. after a lost WebGL context). */
export function leaveImmersive(): void {
  for (const a of ['data-immersive', 'data-scene-ready', 'data-opening']) document.documentElement.removeAttribute(a)
}
