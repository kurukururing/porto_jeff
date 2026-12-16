import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import { CaseStudyBody } from '@/components/project/CaseStudyBody'
import { Gallery } from '@/components/project/Gallery'
import { Link } from '@/i18n/navigation'
import type { ProjectDetail, ProjectListItem } from '@/lib/content/projects'
import { figmaEmbedUrl } from '@/lib/figma'
import { pick, type Locale } from '@/lib/i18n-field'
import { getNextProject } from '@/lib/next-project'
import { cn } from '@/lib/utils'

const linkClass =
  'inline-flex h-10 pointer-coarse:h-11 items-center rounded-pill border border-border px-4 text-sm transition-colors duration-150 ease-brand hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

export async function ProjectDetailView({
  project,
  all,
  locale,
}: {
  project: ProjectDetail
  all: ProjectListItem[]
  locale: Locale
}) {
  const t = await getTranslations('project')
  const title = pick(project, 'title', locale)
  const role = pick(project, 'role', locale)
  const next = getNextProject(all, project.slug)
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
    [t('year'), project.year == null ? '' : String(project.year)],
    [t('tech'), project.skills.map((s) => s.name).join(', ')],
  ].filter(([, v]) => v)

  return (
    <div className="mx-auto w-full max-w-[1120px] px-6 pt-28 pb-16">
      <div data-scene="detail-cover">
        <nav aria-label={t('breadcrumb')}>
          <ol className="flex flex-wrap items-center gap-2 font-mono text-label uppercase text-muted-foreground">
            <li>
              <Link href="/" className="inline-flex items-center hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:min-h-11">
                {t('home')}
              </Link>
            </li>
            <li aria-hidden>›</li>
            <li>
              <Link href="/#projects" className="inline-flex items-center hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:min-h-11">
                {t('projects')}
              </Link>
            </li>
            <li aria-hidden>›</li>
            <li aria-current="page" className="text-foreground">
              {title}
            </li>
          </ol>
        </nav>
        <Link href="/#projects" className="mt-6 inline-flex items-center text-brand-text pointer-coarse:min-h-11 focus-visible:outline-2 focus-visible:outline-ring">
          ← {t('back')}
        </Link>
        <h1 className="mt-6 font-display text-hero italic">{title}</h1>
        {/* Decorative: the alt-bearing cover stays in Gallery. Without a cover, particles draw an empty 16:10 frame. */}
        <div
          data-anchor="image"
          data-src={project.cover_url ?? ''}
          aria-hidden
          className={cn('relative mt-8 aspect-[16/10] max-h-[70svh] w-full', !project.cover_url && 'hidden immersive:block')}
        >
          {project.cover_url && (
            <Image src={project.cover_url} alt="" loading="eager" width={1120} height={700} sizes="(min-width: 1120px) 1072px, 90vw" className="anchor-fallback size-full rounded-card object-cover" />
          )}
        </div>
      </div>
      <div data-scene="detail-body">
        <p className="mt-4 max-w-prose text-lg text-muted-foreground">{pick(project, 'summary', locale)}</p>
        <div className="glass mt-8 p-6">
          <dl className="grid gap-4 sm:grid-cols-3">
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
        </div>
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
        <div className="glass mt-16 p-6 not-has-[section]:hidden sm:p-10">
          <CaseStudyBody sections={project.sections} locale={locale} />
        </div>
        {next && (
          <Link
            href={`/projects/${next.slug}`}
            className="glass group mt-20 flex flex-col gap-2 p-6 transition-colors duration-200 ease-brand hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <span className="font-mono text-label uppercase text-brand-text">{t('next')} →</span>
            <span className="font-display text-2xl italic">{pick(next, 'title', locale)}</span>
          </Link>
        )}
      </div>
    </div>
  )
}
