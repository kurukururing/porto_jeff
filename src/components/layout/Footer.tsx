import { cacheLife } from 'next/cache'
import { getTranslations } from 'next-intl/server'
import { getProfile, type ProfileSocials } from '@/lib/content/profile'
import { Link } from '@/i18n/navigation'
import { BackToTop, CopyEmail } from './FooterActions'

const ITEMS = ['about', 'skills', 'projects', 'experience', 'contact'] as const
const link = 'text-muted-foreground transition-colors duration-150 ease-brand hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

async function currentYear() {
  'use cache'
  cacheLife('days')
  return new Date().getFullYear()
}

export async function Footer() {
  const [t, tn, year, profile] = await Promise.all([getTranslations('footer'), getTranslations('nav'), currentYear(), getProfile()])
  const socials = Object.entries((profile?.socials ?? {}) as ProfileSocials).filter(([, url]) => url)
  return (
    <footer className="relative border-t border-border">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
      <div className="mx-auto max-w-[1120px] px-6 pb-8 pt-section">
        <p className="font-mono text-label uppercase text-brand-text">{t('label')}</p>
        <h2 className="mt-4 max-w-[16ch] text-balance font-display text-hero italic">{t('headline')}</h2>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            data-magnetic
            href="/#contact"
            className="inline-flex h-12 items-center whitespace-nowrap rounded-pill bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors duration-150 ease-brand hover:bg-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {t('cta')}
          </Link>
          {profile?.email && <CopyEmail email={profile.email} />}
        </div>

        <div className="mt-16 grid gap-10 border-t border-border pt-10 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]">
          <nav aria-label={t('navLabel')}>
            <p className="font-mono text-label uppercase text-muted-foreground">{t('navLabel')}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {ITEMS.map((k) => (
                <li key={k}>
                  <Link href={`/#${k}`} className={link}>
                    {tn(k)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="font-mono text-label uppercase text-muted-foreground">{t('socials')}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {socials.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className={`${link} capitalize`}>
                    {name}
                  </a>
                </li>
              ))}
              {profile?.email && (
                <li>
                  <a href={`mailto:${profile.email}`} className={`${link} break-all`}>
                    {profile.email}
                  </a>
                </li>
              )}
            </ul>
          </div>
          <div className="sm:col-span-2 lg:col-span-1 lg:justify-self-end">
            <BackToTop />
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border pt-6 text-sm text-muted-foreground">
          <p>
            © {year} Gregorius Frederick Jefferson. {t('rights')}
          </p>
          <p>{t('built')}</p>
        </div>
      </div>
    </footer>
  )
}
