'use client'

import { ArrowUp, Check, Copy } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

const btn =
  'inline-flex h-12 items-center gap-2 rounded-pill border border-border px-6 text-sm font-medium transition-colors duration-150 ease-brand hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export function CopyEmail({ email }: { email: string }) {
  const t = useTranslations('footer')
  const [done, setDone] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setDone(true)
      setTimeout(() => setDone(false), 2000)
    } catch {
      // clipboard blocked: the mailto link beside it still works
    }
  }
  return (
    <>
      <button type="button" onClick={copy} className={btn}>
        {done ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
        {t('copyEmail')}
      </button>
      <span role="status" className="sr-only">
        {done ? t('copied') : ''}
      </span>
    </>
  )
}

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
