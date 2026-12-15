import type { CSSProperties } from 'react'
import { getTranslations } from 'next-intl/server'
import { Section } from '@/components/common/Section'
import { getSkills, SKILL_CATEGORIES } from '@/lib/content/skills'
import { constellationLayout } from '@/lib/scene/constellation'

const AREAS = ['fullstack', 'uiux'] as const

export async function Skills() {
  const [t, ts, skills] = await Promise.all([getTranslations('sections.skills'), getTranslations('scene.labels'), getSkills()])
  const groups = SKILL_CATEGORIES.map((key) => ({ key, items: skills.filter((s) => s.category === key) })).filter((g) => g.items.length > 0)
  const { clusters, stars } = constellationLayout(groups.map((g) => ({ key: g.key, items: g.items.map((s) => s.name) })))
  return (
    <Section id="skills" label={t('label')} sceneLabel={ts('skills')} title={t('title')} isEmpty={skills.length === 0}>
      <div className="grid gap-8 md:grid-cols-2">
        {AREAS.map((a) => (
          <div key={a}>
            <h3 className="text-lg">{t(`${a}.name`)}</h3>
            <p className="mt-2 max-w-prose text-muted-foreground">{t(`${a}.desc`)}</p>
          </div>
        ))}
      </div>
      <div className="relative mt-12 lg:aspect-[2/1]">
        <div data-anchor="stars" aria-hidden className="aspect-[6/5] w-full lg:absolute lg:inset-0 lg:aspect-auto" />
        {groups.map((g, c) => (
          <div
            key={g.key}
            data-testid="skill-group"
            style={{ '--x': clusters[c].x, '--y': clusters[c].y } as CSSProperties}
            className="group mt-6 lg:absolute lg:left-[calc(var(--x)*100%)] lg:top-[calc(var(--y)*100%)] lg:mt-0 lg:w-[190px] lg:-translate-x-1/2"
          >
            <h3 className="font-mono text-label uppercase text-muted-foreground transition-colors group-has-[[data-star]:hover]:text-brand-text group-has-[[data-star]:focus-visible]:text-brand-text">
              {t(`categories.${g.key}`)}
            </h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {g.items.map((s, j) => {
                const star = stars.find((p) => p.cluster === c && p.index === j)!
                return (
                  <li
                    key={s.id}
                    tabIndex={0}
                    data-star
                    data-x={star.x}
                    data-y={star.y}
                    data-cluster={c}
                    data-index={j}
                    className="cursor-default rounded-pill border border-border bg-card px-3 py-1 text-sm outline-brand-text transition-colors hover:text-brand-text focus-visible:text-brand-text focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    {s.name}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  )
}
