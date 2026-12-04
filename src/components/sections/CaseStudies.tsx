import { getTranslations } from 'next-intl/server'
import { Reveal } from '@/components/effects/Reveal'
import { Section } from '@/components/common/Section'
import { Link } from '@/i18n/navigation'
import { getProjects } from '@/lib/content/projects'
import { pick, type Locale } from '@/lib/i18n-field'

export async function CaseStudies({ locale }: { locale: Locale }) {
  const [t, projects] = await Promise.all([getTranslations('sections.caseStudies'), getProjects()])
  const items = projects.filter((p) => p.has_case_study)
  return (
    <Section id="case-studies" label={t('label')} title={t('title')} isEmpty={items.length === 0}>
      <ul className="flex flex-col gap-6">
        {items.map((p, n) => (
          <li key={p.slug}>
            <Reveal index={n}>
              <Link
                href={`/projects/${p.slug}`}
                className="parallax group flex flex-col gap-3 rounded-card border border-border bg-card p-6 transition-colors duration-200 ease-brand hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:p-8"
              >
                <p className="font-mono text-label uppercase text-brand-text">
                  {[pick(p, 'role', locale), p.year].filter(Boolean).join(' · ')}
                </p>
                <h3 className="font-display text-3xl italic">{pick(p, 'title', locale)}</h3>
                <p className="max-w-prose text-muted-foreground">{pick(p, 'summary', locale)}</p>
                <span className="font-medium text-brand-text">{t('read')} →</span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  )
}
