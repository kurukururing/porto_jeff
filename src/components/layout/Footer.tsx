import { cacheLife } from 'next/cache'
import { getTranslations } from 'next-intl/server'
import { LocalClock } from '@/components/effects/LocalClock'
import { getProfile } from '@/lib/content/profile'
import { Link } from '@/i18n/navigation'
import { NAV_ITEMS } from '@/lib/site'
import { BackToTop } from './FooterActions'

const link = 'text-muted-foreground transition-colors duration-150 ease-brand hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

async function currentYear() {
  'use cache'
  cacheLife('days')
  return new Date().getFullYear()
}

export async function Footer({ locale }: { locale: string }) {
  const [t, tn, year, profile] = await Promise.all([getTranslations('footer'), getTranslations('nav'), currentYear(), getProfile()])
  const name = profile?.name ?? 'Gregorius Frederick Jefferson'
  return (
    <footer className="relative isolate border-t border-border">
      <div className="mx-auto max-w-[1120px] px-6 py-10">
        <div className="glass flex flex-wrap items-center justify-between gap-x-8 gap-y-6 p-6">
          <nav aria-label={t('navLabel')}>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {NAV_ITEMS.map((k, i) => (
                <li key={k}>
                  <Link href={`/#${k}`} className={`${link} inline-flex items-baseline gap-2 pointer-coarse:min-h-11 pointer-coarse:items-center`}>
                    <span aria-hidden className="font-mono text-label text-brand-text">0{i + 1}</span>
                    {tn(k)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <LocalClock locale={locale} />
          <BackToTop />
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          © {year} {name}. {t('rights')}
        </p>
      </div>
    </footer>
  )
}
