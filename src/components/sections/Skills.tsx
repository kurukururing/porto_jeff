import { getTranslations } from 'next-intl/server'
import { Section } from '@/components/common/Section'
import { getSkills, SKILL_CATEGORIES } from '@/lib/content/skills'

const AREAS = ['fullstack', 'uiux'] as const

export async function Skills() {
  const [t, ts, skills] = await Promise.all([getTranslations('sections.skills'), getTranslations('scene.labels'), getSkills()])
  return (
    <Section id="skills" label={t('label')} sceneLabel={ts('skills')} title={t('title')} isEmpty={skills.length === 0}>
      <div className="grid gap-8 sm:grid-cols-2">
        {AREAS.map((a) => (
          <div key={a}>
            <h3 className="text-lg">{t(`${a}.name`)}</h3>
            <p className="mt-2 max-w-prose text-muted-foreground">{t(`${a}.desc`)}</p>
          </div>
        ))}
      </div>
      <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {SKILL_CATEGORIES.map((c) => {
          const items = skills.filter((s) => s.category === c)
          return (
            items.length > 0 && (
              <div key={c} data-testid="skill-group">
                <h3 className="font-mono text-label uppercase text-muted-foreground">{t(`categories.${c}`)}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {items.map((s) => (
                    <li key={s.id} className="rounded-pill border border-border bg-card px-3 py-1 text-sm">
                      {s.name}
                    </li>
                  ))}
                </ul>
              </div>
            )
          )
        })}
      </div>
    </Section>
  )
}
