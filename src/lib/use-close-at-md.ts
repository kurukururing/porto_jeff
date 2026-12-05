import { useEffect } from 'react'

/**
 * Mobile-only drawers/menus: close when the viewport crosses md (rotation, resize). Left open, their
 * trigger is hidden while radix keeps the page inert (pointer-events:none on body).
 */
export function useCloseAtMd(close: () => void) {
  useEffect(() => {
    const mq = matchMedia('(min-width: 48rem)')
    const sync = () => mq.matches && close()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [close])
}
