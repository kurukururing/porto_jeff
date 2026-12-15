import { getTranslations } from 'next-intl/server'
import { Section } from '@/components/common/Section'
import { StatCard } from '@/components/common/StatCard'
import { Reveal } from '@/components/effects/Reveal'
import { getProfile, type ProfileStat } from '@/lib/content/profile'
import { pick, type Locale } from '@/lib/i18n-field'

export async function About({ locale }: { locale: Locale }) {
  const [t, ts, profile] = await Promise.all([getTranslations('sections.about'), getTranslations('scene.labels'), getProfile()])
  const bio = profile ? pick(profile, 'bio', locale).trim() : ''
  const stats = (profile?.stats ?? []) as ProfileStat[]
  return (
    <Section
      id="about"
      label={t('label')}
      sceneLabel={ts('about')}
      title={t('title')}
      isEmpty={!bio && !profile?.photo_url}
      placeholder={{ label: t('photoPlaceholder'), ratio: '4/5' }}
    >
      {profile && (
        // Without the canvas the portrait box is hidden, so the bio spans the full width.
        <div className="grid gap-10 immersive:md:grid-cols-[2fr_3fr]">
          <div
            data-anchor="portrait"
            data-src={profile.photo_url ?? ''}
            data-text="GFJ"
            aria-hidden
            className="hidden aspect-[4/5] w-full max-w-[360px] font-display italic immersive:block"
          />
          <div>
            <p className="max-w-prose font-display text-[clamp(1.5rem,3vw,2.25rem)] leading-snug italic">{bio}</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {stats.slice(0, 3).map((s, n) => (
                <Reveal key={s.label_id} index={n}>
                  <StatCard value={s.value} label={pick(s, 'label', locale)} />
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      )}
    </Section>
  )
}
