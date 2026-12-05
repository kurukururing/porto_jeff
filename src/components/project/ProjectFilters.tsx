'use client'

import { useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useRef, useState } from 'react'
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
  const [text, setText] = useState(query.q)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const counts = countByFilter(items)
  const shown = filterProjects(items, query)

  const update = (next: { type: ProjectFilter; q: string }) => {
    const p = new URLSearchParams()
    if (next.type !== 'all') p.set('type', next.type)
    if (next.q) p.set('q', next.q)
    const qs = p.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  const onSearch = (value: string) => {
    setText(value)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      // read the live url: the closure's query may be stale by now
      const cur = parseProjectQuery(new URLSearchParams(window.location.search))
      update({ type: cur.type, q: value.trim().slice(0, 100) })
    }, 250)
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
              onClick={() => {
                clearTimeout(timer.current)
                update({ type: f, q: text.trim().slice(0, 100) })
              }}
              className="rounded-pill border border-border px-4 py-2 font-mono pointer-coarse:min-h-11 text-label transition-colors aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t(`filters.${f}`)} ({counts[f]})
            </button>
          ))}
        </div>
        <div>
          <label htmlFor="project-search" className="sr-only">
            {t('searchLabel')}
          </label>
          <input
            id="project-search"
            type="search"
            value={text}
            maxLength={100}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full rounded-input border border-border bg-card px-4 py-2 sm:w-64 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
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
            onClick={() => {
              clearTimeout(timer.current)
              setText('')
              update({ type: 'all', q: '' })
            }}
            className="rounded-pill border border-border px-4 py-2 font-mono pointer-coarse:min-h-11 text-label focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {t('reset')}
          </button>
        </div>
      )}
    </div>
  )
}
