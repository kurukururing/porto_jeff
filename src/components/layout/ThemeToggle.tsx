'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { flushSync } from 'react-dom'

export function ThemeToggle({ label = 'Ganti tema' }: { label?: string }) {
  const { resolvedTheme, setTheme } = useTheme()

  function toggle(e: React.MouseEvent<HTMLButtonElement>) {
    const next = resolvedTheme === 'dark' ? 'light' : 'dark'
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTheme(next)
      return
    }
    // new theme grows as a circle from the button; globals.css animates ::view-transition-new(root) with these vars
    const root = document.documentElement
    root.style.setProperty('--vt-x', `${e.clientX}px`)
    root.style.setProperty('--vt-y', `${e.clientY}px`)
    root.dataset.vt = 'theme'
    const vt = document.startViewTransition(() => flushSync(() => setTheme(next)))
    vt.finished.finally(() => delete root.dataset.vt)
  }

  return (
    <button
      type="button"
      aria-label={label}
      onClick={toggle}
      className="inline-flex size-10 pointer-coarse:size-11 items-center justify-center rounded-pill text-foreground transition-colors duration-150 ease-brand hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
    >
      {/* both icons rendered; CSS picks one so SSR markup never mismatches */}
      <Sun className="hidden size-4 dark:block" aria-hidden />
      <Moon className="size-4 dark:hidden" aria-hidden />
    </button>
  )
}
