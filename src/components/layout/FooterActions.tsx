'use client'

import { ArrowUp } from 'lucide-react'
import { useTranslations } from 'next-intl'

const btn =
  'inline-flex h-12 items-center gap-2 rounded-pill border border-border px-6 text-sm font-medium transition-colors duration-150 ease-brand hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export function BackToTop() {
  const t = useTranslations('footer')
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
      className={btn}
    >
      <ArrowUp className="size-4" aria-hidden />
      {t('top')}
    </button>
  )
}
