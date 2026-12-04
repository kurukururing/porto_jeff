import { beforeEach, describe, expect, it, vi } from 'vitest'

// Fake Supabase: every update matches zero rows (missing uuid); storage records removals.
const removed: string[][] = []
const PREFIX = 'http://db.test/storage/v1/object/public/media/'
function from() {
  let op = 'select'
  const b: Record<string, unknown> = {
    then: (res: (v: unknown) => unknown) => res(op === 'update' ? { data: [], error: null } : { data: null, error: null }),
  }
  for (const m of ['select', 'eq', 'in', 'order', 'limit', 'maybeSingle', 'single']) b[m] = () => b
  for (const m of ['update', 'insert', 'delete']) b[m] = () => ((op = m), b)
  return b
}
const storage = {
  from: () => ({
    upload: async () => ({ error: null }),
    getPublicUrl: (p: string) => ({ data: { publicUrl: PREFIX + p } }),
    remove: async (paths: string[]) => (removed.push(paths), { error: null }),
  }),
}
vi.mock('server-only', () => ({}))
vi.mock('next/cache', () => ({ updateTag: () => {}, revalidatePath: () => {}, cacheTag: () => {}, cacheLife: () => {} }))
vi.mock('@/lib/auth', () => ({ requireAdmin: async () => ({}) }))
vi.mock('@/lib/supabase/server', () => ({ createServerClient: async () => ({ from, storage }) }))

const id = '11111111-1111-4111-8111-111111111111'
const notFound = { ok: false, fieldErrors: {}, formError: 'Data tidak ditemukan' }
const form = (o: Record<string, string>) => {
  const fd = new FormData()
  for (const [k, v] of Object.entries(o)) fd.set(k, v)
  return fd
}
const imageForm = () => {
  const fd = form({ alt: 'alt' })
  fd.set('file', new File([new Uint8Array(8)], 'x.png', { type: 'image/png' }))
  return fd
}

beforeEach(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://db.test'
  removed.length = 0
})

describe('update on a missing id', () => {
  it('saveCredential / saveExperience / saveSkill fail', async () => {
    const { saveCredential } = await import('@/app/admin/(dash)/credentials/actions')
    const { saveExperience } = await import('@/app/admin/(dash)/experiences/actions')
    const { saveSkill } = await import('@/app/admin/(dash)/skills/actions')
    expect(await saveCredential(id, null, form({ title: 'Sertifikat', issuer: 'X', kind: 'certificate' }))).toEqual(notFound)
    expect(await saveExperience(id, null, form({ title_id: 'Desainer', org: 'X', start_date: '2024-01-01', kind: 'work' }))).toEqual(notFound)
    expect(await saveSkill(id, null, form({ name: 'Figma', category: 'tools' }))).toEqual(notFound)
  })

  it('setFeatured fails', async () => {
    const { setFeatured } = await import('@/app/admin/(dash)/projects/actions')
    expect(await setFeatured(id, true)).toEqual(notFound)
  })

  it('image setters fail and remove the new upload', async () => {
    const { setCredentialImage } = await import('@/app/admin/(dash)/credentials/actions')
    const { setProjectCover } = await import('@/app/admin/(dash)/projects/actions')
    for (const set of [setCredentialImage, setProjectCover]) {
      removed.length = 0
      expect(await set(id, null, imageForm())).toEqual(notFound)
      expect(removed).toHaveLength(1) // the fresh upload, nothing else
    }
  })
})
