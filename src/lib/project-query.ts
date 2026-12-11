export type ProjectFilter = 'all' | 'fullstack' | 'uiux'
export type ProjectQuery = { type: ProjectFilter }
type Filterable = { type: 'fullstack' | 'uiux' | 'both' }

export function parseProjectQuery(sp: URLSearchParams): ProjectQuery {
  const type = sp.get('type')
  return { type: type === 'fullstack' || type === 'uiux' ? type : 'all' }
}

const matchesType = (t: Filterable['type'], f: ProjectFilter) => f === 'all' || t === 'both' || t === f

export function filterProjects<T extends Filterable>(items: T[], { type }: ProjectQuery): T[] {
  return items.filter((i) => matchesType(i.type, type))
}

export function countByFilter(items: Filterable[]): Record<ProjectFilter, number> {
  return {
    all: items.length,
    fullstack: items.filter((i) => matchesType(i.type, 'fullstack')).length,
    uiux: items.filter((i) => matchesType(i.type, 'uiux')).length,
  }
}
