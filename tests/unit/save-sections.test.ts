import { describe, expect, it, vi } from 'vitest'

const calls: string[] = []
const result = { insert: { error: { message: 'boom' } } as { error: { message: string } | null } }
const table = {
  select: () => ({ eq: async () => ({ data: [{ id: 'old' }], error: null }) }),
  insert: async () => (calls.push('insert'), result.insert),
  delete: () => ({ in: async () => (calls.push('delete'), { error: null }), eq: async () => (calls.push('delete'), { error: null }) }),
}
vi.mock('next/cache', () => ({ updateTag: () => {}, revalidatePath: () => {}, cacheTag: () => {}, cacheLife: () => {} }))
vi.mock('@/lib/auth', () => ({ requireAdmin: async () => ({}) }))
vi.mock('@/lib/upload', () => ({ uploadFile: vi.fn(), removeUploads: vi.fn() }))
vi.mock('@/lib/content/projects', () => ({ SECTION_ORDER: ['problem', 'research', 'persona', 'flow', 'wireframe', 'final', 'result', 'learning'] }))
vi.mock('@/lib/supabase/server', () => ({ createServerClient: async () => ({ from: () => table }) }))

const id = '11111111-1111-4111-8111-111111111111'

describe('saveProjectSections', () => {
  it('keeps old sections when the insert fails', async () => {
    const { saveProjectSections } = await import('@/app/admin/(dash)/projects/actions')
    const r = await saveProjectSections(id, [{ kind: 'problem', body_id: 'x', body_en: '' }])
    expect(r.ok).toBe(false)
    expect(calls).toEqual(['insert']) // no delete after a failed insert
  })
  it('deletes the old rows after a successful insert', async () => {
    calls.length = 0
    result.insert = { error: null }
    const { saveProjectSections } = await import('@/app/admin/(dash)/projects/actions')
    expect((await saveProjectSections(id, [{ kind: 'problem', body_id: 'x', body_en: '' }])).ok).toBe(true)
    expect(calls).toEqual(['insert', 'delete'])
  })
})
