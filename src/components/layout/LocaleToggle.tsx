'use client'

import { useLocale } from 'next-intl'
import { usePathname, useRouter } from '@/i18n/navigation'

export function LocaleToggle({ label }: { label: string }) {
  const locale = useLocale()
  const pathname = usePathname()
  const router = useRouter()
  const other = locale === 'id' ? 'en' : 'id'
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => router.replace(`${pathname}${window.location.hash}`, { locale: other })}
      className="inline-flex h-10 pointer-coarse:h-11 pointer-coarse:min-w-11 items-center justify-center rounded-pill px-3 font-mono text-label uppercase transition-colors duration-150 ease-brand hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
    >
      {other}
    </button>
  )
}
