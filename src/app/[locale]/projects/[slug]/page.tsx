import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { locale as rootLocale } from 'next/root-params'
import { ProjectDetailView } from '@/components/project/ProjectDetailView'
import { routing } from '@/i18n/routing'
import { getProjectBySlug, getProjects } from '@/lib/content/projects'
import { pick, type Locale } from '@/lib/i18n-field'

export async function generateStaticParams() {
  const projects = await getProjects()
  return routing.locales.flatMap((locale) => projects.map((p) => ({ locale, slug: p.slug })))
}

export async function generateMetadata({ params }: PageProps<'/[locale]/projects/[slug]'>): Promise<Metadata> {
  const [locale, { slug }] = await Promise.all([rootLocale(), params])
  const p = await getProjectBySlug(slug)
  if (!p) return {}
  return {
    title: `${pick(p, 'title', locale as Locale)} — Gregorius Frederick Jefferson`,
    description: pick(p, 'summary', locale as Locale),
    openGraph: p.cover_url ? { images: [p.cover_url] } : undefined,
    alternates: { languages: { id: `/id/projects/${slug}`, en: `/en/projects/${slug}` } },
  }
}

// Whole page depends on slug and an unknown slug must answer 404, so there is no shareable shell: allow blocking.
export const instant = false

export default async function ProjectPage({ params }: PageProps<'/[locale]/projects/[slug]'>) {
  const [raw, { slug }] = await Promise.all([rootLocale(), params])
  const [project, all] = await Promise.all([getProjectBySlug(slug), getProjects()])
  if (!project) notFound()
  return (
    <main>
      <ProjectDetailView project={project} all={all} locale={raw as Locale} />
    </main>
  )
}
