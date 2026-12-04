import { cacheLife } from 'next/cache'
import { getTranslations } from 'next-intl/server'
import { GlowCard } from '@/components/effects/GlowCard'
import { LocalClock } from '@/components/effects/LocalClock'
import { getProfile, type ProfileSocials } from '@/lib/content/profile'
import { Link } from '@/i18n/navigation'
import { BackToTop, CopyEmail } from './FooterActions'

const ITEMS = ['about', 'skills', 'projects', 'experience', 'contact'] as const
const link = 'text-muted-foreground transition-colors duration-150 ease-brand hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
const label = 'font-mono text-label uppercase text-muted-foreground'

async function currentYear() {
  'use cache'
  cacheLife('days')
  return new Date().getFullYear()
}

export async function Footer({ locale }: { locale: string }) {
  const [t, tn, th, year, profile] = await Promise.all([
    getTranslations('footer'),
    getTranslations('nav'),
    getTranslations('sections.about.highlights'),
    currentYear(),
    getProfile(),
  ])
  const name = profile?.name ?? 'Gregorius Frederick Jefferson'
  const mark = name.split(' ').at(-1)
  const socials = Object.entries((profile?.socials ?? {}) as ProfileSocials).filter(([, url]) => url)
  return (
    <footer className="relative isolate overflow-clip border-t border-border">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
      <div aria-hidden className="footer-grid pointer-events-none absolute inset-0 -z-10" />
      <div className="mx-auto max-w-[1120px] px-6 pt-section">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <p className="font-mono text-label uppercase text-brand-text">{t('label')}</p>
            <h2 className="mt-4 max-w-[14ch] text-balance font-display text-hero italic">{t('headline')}</h2>
          </div>
          <GlowCard>
            <div className="flex flex-col gap-6 p-6 sm:p-8">
              <p className="flex items-center gap-3">
                <span className="relative flex size-3 shrink-0">
                  <span aria-hidden className="absolute inline-flex size-full rounded-full bg-primary opacity-60 motion-safe:pointer-fine:animate-ping" />
                  <span aria-hidden className="relative inline-flex size-3 rounded-full bg-primary" />
                </span>
                <span className="font-heading text-xl">{th('status')}</span>
              </p>
              <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 border-y border-border py-4">
                <LocalClock locale={locale} />
                <p className="pb-2 text-sm text-muted-foreground">{th('place')}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  data-magnetic
                  href="/#contact"
                  className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-pill bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors duration-150 ease-brand hover:bg-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {t('cta')} <span aria-hidden>→</span>
                </Link>
                {profile?.email && <CopyEmail email={profile.email} />}
              </div>
            </div>
          </GlowCard>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-10 border-t border-border pt-10 md:grid-cols-[1fr_1fr_auto]">
          <nav aria-label={t('navLabel')}>
            <p className={label}>{t('navLabel')}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {ITEMS.map((k, i) => (
                <li key={k}>
                  <Link href={`/#${k}`} className={`${link} group inline-flex items-baseline gap-3`}>
                    <span aria-hidden className="font-mono text-label text-brand-text">0{i + 1}</span>
                    {tn(k)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="min-w-0">
            <p className={label}>{t('socials')}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {socials.map(([net, url]) => (
                <li key={net}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className={`${link} capitalize`}>
                    {net} <span aria-hidden>↗</span>
                  </a>
                </li>
              ))}
              {profile?.email && (
                <li>
                  <a href={`mailto:${profile.email}`} className={`${link} [overflow-wrap:anywhere]`}>
                    {profile.email.split('@')[0]}<wbr />@{profile.email.split('@')[1]}
                  </a>
                </li>
              )}
            </ul>
          </div>
          <div className="col-span-2 md:col-span-1 md:justify-self-end">
            <BackToTop />
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border pt-6 text-sm text-muted-foreground">
          <p>
            © {year} {name}. {t('rights')}
          </p>
          <p>{t('built')}</p>
        </div>
      </div>
      {/* Decorative wordmark bleeding off the bottom edge; the name is already text in the © line. */}
      <div aria-hidden data-testid="footer-mark" className="footer-mark mt-6 select-none">
        <span className="footer-mark-outline">{mark}</span>
        <span className="footer-mark-fill">{mark}</span>
      </div>
    </footer>
  )
}
