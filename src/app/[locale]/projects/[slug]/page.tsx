import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { locale as rootLocale } from 'next/root-params'
import { getTranslations } from 'next-intl/server'
import { CaseStudyBody } from '@/components/project/CaseStudyBody'
import { Gallery } from '@/components/project/Gallery'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { getProjectBySlug, getProjects } from '@/lib/content/projects'
import { pick, type Locale } from '@/lib/i18n-field'
import { figmaEmbedUrl } from '@/lib/figma'
import { getNextProject } from '@/lib/next-project'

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

const linkClass =
  'inline-flex h-10 items-center rounded-pill border border-border px-4 text-sm transition-colors duration-150 ease-brand hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

// Whole page depends on slug and an unknown slug must answer 404, so there is no shareable shell: allow blocking.
export const instant = false

export default async function ProjectPage({ params }: PageProps<'/[locale]/projects/[slug]'>) {
  const [raw, { slug }] = await Promise.all([rootLocale(), params])
  const locale = raw as Locale
  const [t, project, all] = await Promise.all([getTranslations('project'), getProjectBySlug(slug), getProjects()])
  if (!project) notFound()
  const title = pick(project, 'title', locale)
  const role = pick(project, 'role', locale)
  const next = getNextProject(all, slug)
  const images = [
    { src: project.cover_url, alt: project.cover_alt || `${title} — 1` },
    ...project.images.map((i, n) => ({ src: i.url, alt: i.alt || `${title} — ${n + 2}` })),
  ]
  const links = [
    ['github', project.github_url],
    ['demo', project.demo_url],
    ['figma', project.figma_url],
  ] as const
  const embedSrc = figmaEmbedUrl(project.figma_url)
  const meta = [
    [t('role'), role],
    [t('year'), String(project.year)],
    [t('tech'), project.skills.map((s) => s.name).join(', ')],
  ].filter(([, v]) => v)

  return (
    <main className="mx-auto w-full max-w-[1120px] px-6 py-16">
      <nav aria-label={t('breadcrumb')}>
        <ol className="flex flex-wrap items-center gap-2 font-mono text-label uppercase text-muted-foreground">
          <li>
            <Link href="/" className="hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
              {t('home')}
            </Link>
          </li>
          <li aria-hidden>›</li>
          <li>
            <Link href="/#projects" className="hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
              {t('projects')}
            </Link>
          </li>
          <li aria-hidden>›</li>
          <li aria-current="page" className="text-foreground">
            {title}
          </li>
        </ol>
      </nav>
      <Link href="/#projects" className="mt-6 inline-block text-brand-text focus-visible:outline-2 focus-visible:outline-ring">
        ← {t('back')}
      </Link>
      <h1 className="mt-6 font-display text-hero italic">{title}</h1>
      <p className="mt-4 max-w-prose text-lg text-muted-foreground">{pick(project, 'summary', locale)}</p>
      <dl className="mt-8 grid gap-4 sm:grid-cols-3">
        {meta.map(([k, v]) => (
          <div key={k}>
            <dt className="font-mono text-label uppercase text-brand-text">{k}</dt>
            <dd className="mt-1">{v}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-6 flex flex-wrap gap-3">
        {links.map(([k, href]) =>
          href ? (
            <li key={k}>
              <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {t(k)}
              </a>
            </li>
          ) : null,
        )}
      </ul>
      <div className="mt-10">
        <Gallery images={images} placeholder={t('coverPlaceholder')} />
      </div>
      {embedSrc && (
        <div className="mt-10 aspect-[16/10] w-full overflow-hidden rounded-card border border-border">
          <iframe
            title={t('figmaEmbed')}
            loading="lazy"
            allowFullScreen
            src={embedSrc}
            className="size-full"
          />
        </div>
      )}
      <div className="mt-16">
        <CaseStudyBody sections={project.sections} locale={locale} />
      </div>
      {next && (
        <Link
          href={`/projects/${next.slug}`}
          className="group mt-20 flex flex-col gap-2 rounded-card border border-border bg-card p-6 transition-colors duration-200 ease-brand hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span className="font-mono text-label uppercase text-brand-text">{t('next')} →</span>
          <span className="font-display text-2xl italic">{pick(next, 'title', locale)}</span>
        </Link>
      )}
    </main>
  )
}
