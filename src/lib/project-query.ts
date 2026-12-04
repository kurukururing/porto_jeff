export type ProjectFilter = 'all' | 'fullstack' | 'uiux'
export type ProjectQuery = { type: ProjectFilter; q: string }
type Filterable = { type: 'fullstack' | 'uiux' | 'both'; title_id: string; title_en: string | null; skills: { name: string }[] }

export function parseProjectQuery(sp: URLSearchParams): ProjectQuery {
  const type = sp.get('type')
  return { type: type === 'fullstack' || type === 'uiux' ? type : 'all', q: (sp.get('q') ?? '').trim().slice(0, 100) }
}

const matchesType = (t: Filterable['type'], f: ProjectFilter) => f === 'all' || t === 'both' || t === f

export function filterProjects<T extends Filterable>(items: T[], { type, q }: ProjectQuery): T[] {
  const needle = q.toLocaleLowerCase()
  return items.filter(
    (i) =>
      matchesType(i.type, type) &&
      (!needle || [i.title_id, i.title_en ?? '', ...i.skills.map((s) => s.name)].some((s) => s.toLocaleLowerCase().includes(needle))),
  )
}

export function countByFilter(items: Pick<Filterable, 'type'>[]): Record<ProjectFilter, number> {
  return {
    all: items.length,
    fullstack: items.filter((i) => matchesType(i.type, 'fullstack')).length,
    uiux: items.filter((i) => matchesType(i.type, 'uiux')).length,
  }
}
