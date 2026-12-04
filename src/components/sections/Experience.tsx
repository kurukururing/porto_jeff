import { getFormatter, getTranslations } from 'next-intl/server'
import { Reveal } from '@/components/effects/Reveal'
import { Section } from '@/components/common/Section'
import { getExperiences } from '@/lib/content/experiences'
import { pick, type Locale } from '@/lib/i18n-field'

export async function Experience({ locale }: { locale: Locale }) {
  const [t, format, items] = await Promise.all([getTranslations('sections.experience'), getFormatter(), getExperiences()])
  const fmt = (d: string) =>
    format.dateTime(new Date(d), {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    })
  return (
    <Section id="experience" label={t('label')} title={t('title')} isEmpty={items.length === 0}>
      <ol className="space-y-6 border-l border-border pl-6">
        {items.map((e, n) => {
          const bullets = e.bullets_en.length > 0 && locale === 'en' ? e.bullets_en : e.bullets_id
          return (
            <li key={e.id} className="stack-card relative" style={{ '--i': n } as React.CSSProperties}>
              <Reveal index={n} className="rounded-card border border-border bg-card p-6">
                <span aria-hidden className="absolute top-8 -left-[31px] size-2.5 rounded-full bg-primary" />
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-pill border border-border px-2 py-0.5 font-mono text-label uppercase text-brand-text">
                    {t(`kinds.${e.kind}`)}
                  </span>
                  <span className="font-mono text-label text-muted-foreground">
                    {fmt(e.start_date)} – {e.end_date ? fmt(e.end_date) : t('present')}
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-semibold">{pick(e, 'title', locale)}</h3>
                <p className="text-muted-foreground">{e.org}</p>
                <p className="mt-3 max-w-prose">{pick(e, 'description', locale)}</p>
                {bullets.length > 0 && (
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-muted-foreground">
                    {bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </Reveal>
            </li>
          )
        })}
      </ol>
    </Section>
  )
}
