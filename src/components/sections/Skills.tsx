import { getTranslations } from 'next-intl/server'
import { Marquee } from '@/components/effects/Marquee'
import { Section } from '@/components/common/Section'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { getSkills, SKILL_CATEGORIES } from '@/lib/content/skills'

const AREAS = ['fullstack', 'uiux'] as const

export async function Skills() {
  const [t, skills] = await Promise.all([getTranslations('sections.skills'), getSkills()])
  return (
    <Section id="skills" label={t('label')} title={t('title')} isEmpty={skills.length === 0}>
      <Accordion type="single" collapsible>
        {AREAS.map((a, i) => (
          <AccordionItem key={a} value={a}>
            <AccordionTrigger className="gap-4 py-5 text-lg">
              <span>
                <span className="mr-4 font-mono text-label text-brand-text">{String(i + 1).padStart(2, '0')}</span>
                {t(`${a}.name`)}
              </span>
            </AccordionTrigger>
            <AccordionContent className="max-w-prose text-muted-foreground">{t(`${a}.desc`)}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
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
      <Marquee items={skills.map((s) => s.name)} />
    </Section>
  )
}
