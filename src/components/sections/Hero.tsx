import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { getProfile } from '@/lib/content/profile'
import { pick, type Locale } from '@/lib/i18n-field'
import { AsciiField } from '@/components/effects/AsciiField'
import { RoleRotator } from '@/components/effects/RoleRotator'
import { HeroVisual } from './HeroVisual'

const button = 'inline-flex min-h-11 items-center whitespace-nowrap rounded-pill px-6 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export async function Hero({ locale }: { locale: Locale }) {
  const [t, profile] = await Promise.all([getTranslations('sections.hero'), getProfile()])
  if (!profile) return null
  const roles = pick(profile, 'roles', locale).split('·').map((r) => r.trim()).filter(Boolean)
  const words = profile.name.split(' ')
  const last = words.pop()
  return (
    <section id="hero" className="relative isolate mx-auto grid max-w-[1120px] items-center gap-12 px-6 pt-28 pb-section lg:grid-cols-2 lg:pt-40">
      <AsciiField />
      <div>
        <p className="font-mono text-label uppercase text-brand-text">{t('label')}</p>
        <h1 className="mt-4 font-display text-hero italic">
          {words.join(' ')} <span className="text-gradient">{last}</span>
        </h1>
        <RoleRotator roles={roles} />
        <p className="mt-2 text-sm text-muted-foreground">{profile.campus}</p>
        <p className="mt-4 max-w-prose text-muted-foreground">{pick(profile, 'bio', locale)}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/#projects" data-magnetic className={`${button} bg-primary text-primary-foreground hover:opacity-90`}>
            {t('ctaProjects')}
          </Link>
          {profile.cv_url && (
            <a href={profile.cv_url} target="_blank" rel="noopener" download className={`${button} border border-border hover:bg-secondary`}>
              {t('ctaCv')}
            </a>
          )}
        </div>
      </div>
      <div className="hidden lg:block">
        <HeroVisual name={profile.name} roles={roles} label={t('cardLabel')} photoUrl={profile.photo_url} />
      </div>
    </section>
  )
}
