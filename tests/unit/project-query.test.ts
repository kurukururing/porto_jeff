import { describe, expect, it } from 'vitest'
import { countByFilter, filterProjects, parseProjectQuery } from '@/lib/project-query'

type P = { type: 'fullstack' | 'uiux' | 'both'; title_id: string; title_en: string | null; skills: { name: string }[] }
const p = (type: P['type'], title_id: string, skills: string[] = [], title_en: string | null = null): P => ({
  type, title_id, title_en, skills: skills.map((name) => ({ name })),
})
const items = [p('fullstack', 'A', ['React']), p('both', 'B'), p('uiux', 'C 100%'), p('uiux', 'D', [], 'Dash')]

describe('project-query', () => {
  it('parses unknown type to all and ignores the legacy q parameter', () => {
    expect(parseProjectQuery(new URLSearchParams('type=xyz'))).toEqual({ type: 'all' })
    expect(parseProjectQuery(new URLSearchParams('type=uiux&q=zzz'))).toEqual({ type: 'uiux' })
  })
  it('both passes fullstack and uiux filters', () => {
    expect(filterProjects(items, { type: 'fullstack' }).map((i) => i.title_id)).toEqual(['A', 'B'])
    expect(filterProjects(items, { type: 'uiux' }).map((i) => i.title_id)).toEqual(['B', 'C 100%', 'D'])
  })
  it('counts per filter', () => {
    const seed = [p('fullstack', 'a'), p('fullstack', 'b'), p('both', 'c'), p('uiux', 'd'), p('uiux', 'e'), p('uiux', 'f')]
    expect(countByFilter(seed)).toEqual({ all: 6, fullstack: 3, uiux: 4 })
  })
})
