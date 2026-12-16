'use client'

import { Menu } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useCallback, useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Link } from '@/i18n/navigation'
import { useIndicator } from '@/lib/scene/store'
import { NAV_ITEMS } from '@/lib/site'
import { useCloseAtMd } from '@/lib/use-close-at-md'
import { LocaleToggle } from './LocaleToggle'

const pad = (n: number) => String(n).padStart(2, '0')

export function Navbar() {
  const t = useTranslations()
  const [open, setOpen] = useState(false)
  const scene = useIndicator()
  useCloseAtMd(useCallback(() => setOpen(false), []))
  const link = 'relative rounded-pill px-3 py-2 after:absolute after:inset-x-3 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 after:ease-brand hover:after:scale-x-100 focus-visible:after:scale-x-100 motion-reduce:after:transition-none text-sm text-muted-foreground transition-colors duration-150 ease-brand hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring'
  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4">
      <nav
        aria-label="Main"
        className="glass mx-auto flex max-w-[1120px] items-center justify-between gap-2 rounded-pill py-2 pl-5 pr-2"
      >
        <div className="flex items-center gap-3">
          <Link href="/" className="inline-flex items-center font-display text-xl italic pointer-coarse:min-h-11 pointer-coarse:min-w-11 focus-visible:outline-2 focus-visible:outline-ring">
            GFJ
          </Link>
          {scene && (
            <p data-testid="scene-indicator" aria-hidden className="font-mono text-label whitespace-nowrap text-muted-foreground tabular-nums">
              {pad(scene.index)} / {pad(scene.total)}
              {/* md–lg: the desktop menu needs the room (long ID labels overflow the bar at 768px) */}
              <span className="hidden sm:inline md:max-lg:hidden"> · {scene.label}</span>
            </p>
          )}
        </div>
        <ul className="hidden items-center md:flex">
          {NAV_ITEMS.map((k) => (
            <li key={k}>
              <Link href={`/#${k}`} className={link}>
                {t(`nav.${k}`)}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1">
          <LocaleToggle label={t('common.language')} />
          <Link
            href="/#contact"
            className="hidden h-10 items-center rounded-pill bg-primary px-5 motion-safe:active:scale-[0.98] text-sm font-medium text-primary-foreground transition-colors duration-150 ease-brand hover:bg-primary/80 focus-visible:outline-2 focus-visible:outline-ring md:inline-flex"
          >
            {t('nav.cta')}
          </Link>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                aria-label={t('nav.menu')}
                className="inline-flex size-10 pointer-coarse:size-11 items-center justify-center rounded-pill hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring md:hidden"
              >
                <Menu className="size-5" aria-hidden />
              </button>
            </DialogTrigger>
            <DialogContent className="inset-0 h-dvh w-screen max-w-none translate-x-0 translate-y-0 justify-center rounded-none sm:max-w-none">
              <DialogTitle className="sr-only">{t('nav.menu')}</DialogTitle>
              <DialogDescription className="sr-only">{t('nav.menu')}</DialogDescription>
              <ul className="flex flex-col items-center gap-6">
                {NAV_ITEMS.map((k) => (
                  <li key={k}>
                    <Link href={`/#${k}`} onClick={() => setOpen(false)} className="font-display text-h2 italic focus-visible:outline-2 focus-visible:outline-ring">
                      {t(`nav.${k}`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </DialogContent>
          </Dialog>
        </div>
      </nav>
    </header>
  )
}
