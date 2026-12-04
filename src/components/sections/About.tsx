import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import { Placeholder } from '@/components/common/Placeholder'
import { Section } from '@/components/common/Section'
import { StatCard } from '@/components/common/StatCard'
import { UiCodeReveal } from '@/components/effects/UiCodeReveal'
import { getProfile, type ProfileStat } from '@/lib/content/profile'
import { pick, type Locale } from '@/lib/i18n-field'

export async function About({ locale }: { locale: Locale }) {
  const [t, profile] = await Promise.all([getTranslations('sections.about'), getProfile()])
  const bio = profile ? pick(profile, 'bio', locale).trim() : ''
  const stats = (profile?.stats ?? []) as ProfileStat[]
  return (
    <Section
      id="about"
      label={t('label')}
      title={t('title')}
      isEmpty={!bio && !profile?.photo_url}
      placeholder={{ label: t('photoPlaceholder'), ratio: '4/5' }}
    >
      {profile && (
        <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
          {profile.photo_url ? (
            <Image
              src={profile.photo_url}
              alt={profile.photo_alt ?? ''}
              width={480}
              height={600}
              className="aspect-[4/5] w-full rounded-card object-cover"
            />
          ) : (
            <Placeholder label={t('photoPlaceholder')} ratio="4/5" />
          )}
          <div>
            <p className="max-w-prose text-lg">{bio}</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {stats.slice(0, 3).map((s) => (
                <StatCard key={s.label_id} value={s.value} label={pick(s, 'label', locale)} />
              ))}
            </div>
          </div>
        </div>
      )}
      <UiCodeReveal
        labels={{ caption: t('reveal.caption'), slider: t('reveal.slider'), showCode: t('reveal.showCode'), showUi: t('reveal.showUi') }}
      />
    </Section>
  )
}
