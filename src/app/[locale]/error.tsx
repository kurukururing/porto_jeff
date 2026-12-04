'use client'

import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'

const btn = 'inline-flex h-11 items-center rounded-pill px-6 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export default function Error({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations('error')
  return (
    <main className="mx-auto flex max-w-[1120px] flex-1 flex-col items-start justify-center gap-4 px-6 py-section">
      <h1 className="font-display text-hero italic">{t('title')}</h1>
      <p className="max-w-prose text-muted-foreground">{t('text')}</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={reset} className={`${btn} bg-primary text-primary-foreground hover:opacity-90`}>
          {t('retry')}
        </button>
        <Link href="/" className={`${btn} border border-border hover:bg-secondary`}>
          {t('home')}
        </Link>
      </div>
    </main>
  )
}
