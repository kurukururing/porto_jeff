import { ViewTransition } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { locale as rootLocale } from 'next/root-params'
import { ProjectDetailView } from '@/components/project/ProjectDetailView'
import { routing } from '@/i18n/routing'
import { getProjectBySlug, getProjects } from '@/lib/content/projects'
import { pick, type Locale } from '@/lib/i18n-field'

export async function generateStaticParams() {
  const projects = await getProjects()
  // Cache Components requires ≥1 param; an empty DB (fresh production) gets a placeholder slug that renders 404.
  const slugs = projects.length ? projects.map((p) => p.slug) : ['_']
  return routing.locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })))
}

export async function generateMetadata({ params }: PageProps<'/[locale]/projects/[slug]'>): Promise<Metadata> {
  const [locale, { slug }] = await Promise.all([rootLocale(), params])
  const p = await getProjectBySlug(slug)
  if (!p) return {}
  const title = `${pick(p, 'title', locale as Locale)} — Gregorius Frederick Jefferson`
  const description = pick(p, 'summary', locale as Locale)
  const url = `/${locale}/projects/${slug}`
  return {
    title,
    description,
    openGraph: { title, description, locale, url, type: 'article', images: p.cover_url ? [p.cover_url] : undefined },
    alternates: { canonical: url, languages: { id: `/id/projects/${slug}`, en: `/en/projects/${slug}` } },
  }
}

// Whole page depends on slug and an unknown slug must answer 404, so there is no shareable shell: allow blocking.
export const instant = false

export default async function ProjectPage({ params }: PageProps<'/[locale]/projects/[slug]'>) {
  const [raw, { slug }] = await Promise.all([rootLocale(), params])
  const [project, all] = await Promise.all([getProjectBySlug(slug), getProjects()])
  if (!project) notFound()
  return (
    <ViewTransition>
      <main>
        <ProjectDetailView project={project} all={all} locale={raw as Locale} />
      </main>
    </ViewTransition>
  )
}
