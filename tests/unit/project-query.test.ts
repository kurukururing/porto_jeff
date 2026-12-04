import { describe, expect, it } from 'vitest'
import { countByFilter, filterProjects, parseProjectQuery } from '@/lib/project-query'

type P = { type: 'fullstack' | 'uiux' | 'both'; title_id: string; title_en: string | null; skills: { name: string }[] }
const p = (type: P['type'], title_id: string, skills: string[] = [], title_en: string | null = null): P => ({
  type, title_id, title_en, skills: skills.map((name) => ({ name })),
})
const items = [p('fullstack', 'A', ['React']), p('both', 'B'), p('uiux', 'C 100%'), p('uiux', 'D', [], 'Dash')]

describe('project-query', () => {
  it('parses unknown type to all and trims/caps q', () => {
    expect(parseProjectQuery(new URLSearchParams('type=xyz'))).toEqual({ type: 'all', q: '' })
    expect(parseProjectQuery(new URLSearchParams('type=uiux&q=%20ab%20')).q).toBe('ab')
    expect(parseProjectQuery(new URLSearchParams(`q=${'x'.repeat(150)}`)).q).toHaveLength(100)
  })
  it('both passes fullstack and uiux filters', () => {
    expect(filterProjects(items, { type: 'fullstack', q: '' }).map((i) => i.title_id)).toEqual(['A', 'B'])
    expect(filterProjects(items, { type: 'uiux', q: '' }).map((i) => i.title_id)).toEqual(['B', 'C 100%', 'D'])
  })
  it('matches skills and en title case-insensitively', () => {
    expect(filterProjects(items, { type: 'all', q: 'REACT' })).toHaveLength(1)
    expect(filterProjects(items, { type: 'all', q: 'dash' })).toHaveLength(1)
  })
  it('treats special characters literally', () => {
    expect(filterProjects(items, { type: 'all', q: '%' }).map((i) => i.title_id)).toEqual(['C 100%'])
    expect(filterProjects(items, { type: 'all', q: '(' })).toEqual([])
    expect(filterProjects(items, { type: 'all', q: '.' })).toEqual([])
  })
  it('counts per filter', () => {
    const seed = [p('fullstack', 'a'), p('fullstack', 'b'), p('both', 'c'), p('uiux', 'd'), p('uiux', 'e'), p('uiux', 'f')]
    expect(countByFilter(seed)).toEqual({ all: 6, fullstack: 3, uiux: 4 })
  })
})
