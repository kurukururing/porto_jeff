import { getTranslations } from 'next-intl/server'
import type { ProjectDetail } from '@/lib/content/projects'
import { pick, type Locale } from '@/lib/i18n-field'

export async function CaseStudyBody({ sections, locale }: { sections: ProjectDetail['sections']; locale: Locale }) {
  const t = await getTranslations('project.sections')
  const shown = sections.map((s) => ({ ...s, body: pick(s, 'body', locale) })).filter((s) => s.body.trim())
  return (
    <div className="flex flex-col gap-10">
      {shown.map((s) => (
        <section key={s.id} aria-labelledby={`cs-${s.id}`}>
          <h2 id={`cs-${s.id}`} className="font-display text-h2 italic">
            {t(s.kind)}
          </h2>
          <p className="mt-4 max-w-prose whitespace-pre-line text-muted-foreground">{s.body}</p>
        </section>
      ))}
    </div>
  )
}
