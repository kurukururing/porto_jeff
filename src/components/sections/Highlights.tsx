import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import { Placeholder } from '@/components/common/Placeholder'
import { GlowCard } from '@/components/effects/GlowCard'
import { LocalClock } from '@/components/effects/LocalClock'
import { Reveal } from '@/components/effects/Reveal'
import { Link } from '@/i18n/navigation'
import { getProjects } from '@/lib/content/projects'
import { pick, type Locale } from '@/lib/i18n-field'

const CATEGORY = { fullstack: 'Full Stack', uiux: 'UI/UX', both: 'Full Stack · UI/UX' }
const label = 'font-mono text-label uppercase text-brand-text'

export async function Highlights({ locale }: { locale: Locale }) {
  const [t, projects] = await Promise.all([getTranslations('sections.about.highlights'), getProjects()])
  const p = projects.find((x) => x.featured) ?? projects[0] // list is already featured-first
  const learning = t.raw('learningItems') as string[]
  return (
    <div data-testid="highlights" className="mt-16">
      <h3 className="font-display text-3xl italic">{t('title')}</h3>
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {p && (
          <Reveal className="md:col-span-2 lg:row-span-2">
            <GlowCard className="h-full">
              <div className="aspect-[16/9] w-full overflow-hidden">
                {p.cover_url ? (
                  <Image src={p.cover_url} alt={p.cover_alt ?? ''} width={800} height={450} sizes="(min-width: 1024px) 60vw, 90vw" className="size-full object-cover" />
                ) : (
                  <Placeholder label="[Cover]" ratio="16/9" />
                )}
              </div>
              <div data-testid="spotlight" className="flex flex-1 flex-col gap-3 p-6">
                <p className={label}>
                  {t('spotlight')} · {CATEGORY[p.type]}
                </p>
                <h4 className="font-display text-3xl italic">{pick(p, 'title', locale)}</h4>
                <p className="text-muted-foreground">{pick(p, 'summary', locale)}</p>
                <ul className="flex flex-wrap gap-2">
                  {p.skills.map((s) => (
                    <li key={s.name} className="rounded-pill border border-border px-3 py-1 font-mono text-label">
                      {s.name}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/projects/${p.slug}`}
                  className="mt-auto w-fit pt-2 text-brand-text underline underline-offset-4 before:absolute before:inset-0 before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  {t('viewDetail')} →
                </Link>
              </div>
            </GlowCard>
          </Reveal>
        )}
        <Reveal index={1}>
          <GlowCard className="h-full">
            <div className="flex h-full flex-col items-start gap-4 p-6">
              <p className="flex items-center gap-3">
                <span className="relative flex size-3">
                  <span aria-hidden className="absolute inline-flex size-full rounded-full bg-primary opacity-60 motion-safe:animate-ping" />
                  <span aria-hidden className="relative inline-flex size-3 rounded-full bg-primary" />
                </span>
                <span className="font-heading text-lg">{t('status')}</span>
              </p>
              <a
                href="#contact"
                className="mt-auto inline-flex whitespace-nowrap rounded-pill bg-primary px-5 py-2 text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {t('cta')}
              </a>
            </div>
          </GlowCard>
        </Reveal>
        <Reveal index={2}>
          <GlowCard className="h-full">
            <div className="flex h-full flex-col gap-2 p-6">
              <p className={label}>{t('timeLabel')}</p>
              <LocalClock locale={locale} />
              <p className="text-muted-foreground">{t('place')}</p>
            </div>
          </GlowCard>
        </Reveal>
        <Reveal index={3} className="md:col-span-2 lg:col-span-3">
          <GlowCard>
            <div className="flex flex-wrap items-center gap-3 p-6">
              <p className={`${label} mr-2`}>{t('learning')}</p>
              <ul className="flex flex-wrap gap-2">
                {learning.map((s) => (
                  <li key={s} className="rounded-pill border border-border px-3 py-1 font-mono text-label">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </GlowCard>
        </Reveal>
      </div>
    </div>
  )
}
