'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'

export function ThemeToggle({ label = 'Ganti tema' }: { label?: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      className="inline-flex size-10 pointer-coarse:size-11 items-center justify-center rounded-pill text-foreground transition-colors duration-150 ease-brand hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
    >
      {/* both icons rendered; CSS picks one so SSR markup never mismatches */}
      <Sun className="hidden size-4 dark:block" aria-hidden />
      <Moon className="size-4 dark:hidden" aria-hidden />
    </button>
  )
}
