'use client'

import { useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { usePathname, useRouter } from '@/i18n/navigation'
import { countByFilter, filterProjects, parseProjectQuery, type ProjectFilter } from '@/lib/project-query'
import { ProjectCard, type CardItem } from './ProjectCard'

const FILTERS: ProjectFilter[] = ['all', 'fullstack', 'uiux']

export function ProjectFilters({ items, coverPlaceholder }: { items: CardItem[]; coverPlaceholder: string }) {
  const t = useTranslations('sections.projects')
  const router = useRouter()
  const pathname = usePathname()
  const sp = useSearchParams()
  const query = parseProjectQuery(sp)
  const counts = countByFilter(items)
  const shown = filterProjects(items, query)

  const update = (type: ProjectFilter) => {
    router.replace(type === 'all' ? pathname : `${pathname}?type=${type}`, { scroll: false })
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label={t('filterLabel')} className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={query.type === f}
              onClick={() => update(f)}
              className="rounded-pill border border-border px-4 py-2 font-mono pointer-coarse:min-h-11 text-label transition-colors aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t(`filters.${f}`)} ({counts[f]})
            </button>
          ))}
        </div>
      </div>
      {shown.length ? (
        <ul className="mt-8 grid grid-flow-dense gap-6 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((i, n) => (
            <ProjectCard key={i.slug} item={i} coverPlaceholder={coverPlaceholder} index={n} />
          ))}
        </ul>
      ) : (
        <div role="status" className="mt-8 flex flex-col items-start gap-4 rounded-card border border-dashed border-border p-8">
          <p>{t('empty')}</p>
          <button
            type="button"
            onClick={() => update('all')}
            className="rounded-pill border border-border px-4 py-2 font-mono pointer-coarse:min-h-11 text-label focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {t('reset')}
          </button>
        </div>
      )}
    </div>
  )
}
