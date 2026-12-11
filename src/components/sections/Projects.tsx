import { Suspense } from 'react'
import { getTranslations } from 'next-intl/server'
import { Section } from '@/components/common/Section'
import { ProjectCard } from '@/components/project/ProjectCard'
import { ProjectFilters } from '@/components/project/ProjectFilters'
import { getProjects } from '@/lib/content/projects'
import { pick, type Locale } from '@/lib/i18n-field'
import { PROJECT_CATEGORY } from '@/lib/site'

export async function Projects({ locale }: { locale: Locale }) {
  const [t, ts, projects] = await Promise.all([getTranslations('sections.projects'), getTranslations('scene.labels'), getProjects()])
  const items = projects.map((p) => ({
    slug: p.slug,
    type: p.type,
    title_id: p.title_id,
    title_en: p.title_en,
    skills: p.skills,
    title: pick(p, 'title', locale),
    summary: pick(p, 'summary', locale),
    category: PROJECT_CATEGORY[p.type],
    cover_url: p.cover_url,
    cover_alt: p.cover_alt,
    featured: p.featured,
  }))
  const cover = t('coverPlaceholder')
  return (
    <Section id="projects" label={t('label')} sceneLabel={ts('projects')} title={t('title')} isEmpty={items.length === 0}>
      {/* fallback = unfiltered grid, so the prerendered HTML has the same height (no CLS) */}
      <Suspense
        fallback={
          <div>
            <div className="h-11" />
            <ul className="mt-8 grid grid-flow-dense gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((i, n) => (
                <ProjectCard key={i.slug} item={i} coverPlaceholder={cover} index={n} />
              ))}
            </ul>
          </div>
        }
      >
        <ProjectFilters items={items} coverPlaceholder={cover} />
      </Suspense>
    </Section>
  )
}
