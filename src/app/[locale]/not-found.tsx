import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'

export default async function NotFound() {
  const t = await getTranslations('notFound')
  return (
    <main data-scene="not-found" className="mx-auto flex max-w-[1120px] flex-1 flex-col items-start justify-center gap-4 px-6 py-section">
      <p data-anchor="text" data-text="404" aria-hidden className="font-display italic leading-none text-[clamp(8rem,30vw,22rem)]">
        <span className="anchor-fallback transition-opacity duration-700 ready:opacity-0">404</span>
      </p>
      <p className="font-mono text-label uppercase text-brand-text">404</p>
      <h1 className="font-display text-hero italic">{t('title')}</h1>
      <p className="max-w-prose text-muted-foreground">{t('text')}</p>
      <Link href="/" className="inline-flex h-11 items-center rounded-pill bg-primary px-6 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        {t('home')}
      </Link>
    </main>
  )
}
