import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { getProfile } from '@/lib/content/profile'
import { pick, type Locale } from '@/lib/i18n-field'

const button = 'inline-flex min-h-11 items-center whitespace-nowrap rounded-pill px-6 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export async function Hero({ locale }: { locale: Locale }) {
  const [t, ts, profile] = await Promise.all([getTranslations('sections.hero'), getTranslations('scene'), getProfile()])
  if (!profile) return null
  const roles = pick(profile, 'roles', locale).split('·').map((r) => r.trim()).filter(Boolean)
  const words = profile.name.split(' ')
  const last = words.pop()
  return (
    <section id="hero" data-scene="hero" data-label={ts('labels.hero')} className="relative isolate flex min-h-svh flex-col justify-end">
      {/* The particle portrait forms over this box; its font sets the particle initials. */}
      <div data-anchor="portrait" data-src={profile.photo_url ?? ''} data-text="GFJ" className="absolute inset-x-6 top-[10svh] mx-auto h-[56svh] max-w-[680px] font-display italic">
        <div className="anchor-fallback absolute inset-0 flex items-center justify-center transition-opacity duration-700 ready:opacity-0">
          {profile.photo_url ? (
            // 4:5 box (the admin photo ratio): the halftone vignette is drawn on the element box, so it must hug the photo
            <div className="relative aspect-[4/5] h-full max-w-full">
              <Image
                src={profile.photo_url}
                alt={profile.photo_alt || profile.name}
                fill
                sizes="(min-width: 768px) 45svh, 100vw"
                loading="eager"
                fetchPriority="high"
                className="halftone object-contain"
              />
            </div>
          ) : (
            <span aria-hidden className="font-display text-[clamp(6rem,30vw,18rem)] italic text-foreground/15">GFJ</span>
          )}
        </div>
      </div>
      <div className="relative bg-gradient-to-t from-background via-background/80 to-transparent pt-32">
        <div className="mx-auto max-w-[1120px] px-6 pb-12">
          <p className="font-mono text-label uppercase text-brand-text">{t('label')}</p>
          {/* pb: room for the gradient word's descender box at leading 0.9 */}
          <h1 className="mt-4 pb-[0.2em] font-display text-[clamp(3rem,10vw,9.5rem)] leading-[0.9] italic">
            {words.join(' ')} <span className="text-gradient -mb-[0.2em] pb-[0.2em]">{last}</span>
          </h1>
          <p className="mt-4 font-mono text-label uppercase text-brand-text">
            {roles.map((r, i) => (
              <span key={`${i}-${r}`}>
                {i > 0 && <span aria-hidden> · </span>}
                <span>{r}</span>
              </span>
            ))}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">{profile.campus}</p>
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
          <p className="mt-6 hidden max-w-prose text-muted-foreground sm:block">{pick(profile, 'bio', locale)}</p>
          <p className="mt-8 hidden items-center gap-3 font-mono text-label uppercase text-muted-foreground immersive:flex">
            <span aria-hidden className="h-px w-8 bg-current" />
            {ts('scrollHint')}
          </p>
        </div>
      </div>
    </section>
  )
}
