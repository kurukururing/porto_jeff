import { describe, expect, test, vi } from 'vitest'

vi.mock('next/cache', () => ({ cacheTag: () => {}, cacheLife: () => {} }))

const { getProjects, getProjectBySlug } = await import('@/lib/content/projects')
const { getExperiences } = await import('@/lib/content/experiences')
const { getProfile } = await import('@/lib/content/profile')
const { getSkills } = await import('@/lib/content/skills')
const { getCredentials } = await import('@/lib/content/credentials')

describe('public content layer', () => {
  test('getProjects returns published only, featured first, with skills', async () => {
    const projects = await getProjects()
    expect(projects).toHaveLength(6)
    expect(projects.some((p) => p.slug === 'draft-placeholder')).toBe(false)
    expect(projects[0].featured).toBe(true)
    expect(projects[0].skills.map((s) => s.name)).toContain('Next.js')
  })

  test('getProjects flags case studies', async () => {
    const projects = await getProjects()
    expect(projects.find((p) => p.slug === 'nama-project-4')?.has_case_study).toBe(true)
    expect(projects.find((p) => p.slug === 'nama-project-1')?.has_case_study).toBe(false)
  })

  test('getProjectBySlug hides drafts', async () => {
    expect(await getProjectBySlug('draft-placeholder')).toBeNull()
    expect(await getProjectBySlug('does-not-exist')).toBeNull()
  })

  test('getProjectBySlug orders sections by enum kind', async () => {
    const p = await getProjectBySlug('nama-project-4')
    expect(p?.sections.map((s) => s.kind)).toEqual(['problem', 'research', 'persona', 'flow', 'wireframe', 'final', 'result', 'learning'])
  })

  test('getExperiences newest first', async () => {
    const exps = await getExperiences()
    const dates = exps.map((e) => e.start_date)
    expect(dates).toEqual([...dates].sort().reverse())
  })

  test('profile, skills, credentials load', async () => {
    expect((await getProfile())?.name).toBe('Gregorius Frederick Jefferson')
    expect(await getSkills()).toHaveLength(12)
    expect(await getCredentials()).toHaveLength(3)
  })
})
