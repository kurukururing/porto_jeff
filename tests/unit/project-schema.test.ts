import { describe, expect, it } from 'vitest'
import { projectSchema } from '@/lib/schemas/project'

const base = { slug: 'proyek-satu', type: 'fullstack', status: 'draft', title_id: 'Judul', summary_id: 'Ringkas', role_id: 'Dev', year: 2025 }

describe('projectSchema', () => {
  it('rejects a slug with spaces/capitals', () => {
    expect(projectSchema.safeParse({ ...base, slug: 'Proyek Satu' }).success).toBe(false)
  })
  it('normalises empty optional strings to null', () => {
    const r = projectSchema.parse({ ...base, demo_url: '', title_en: '' })
    expect(r.demo_url).toBeNull()
    expect(r.title_en).toBeNull()
  })
  it('rejects non-https urls', () => {
    expect(projectSchema.safeParse({ ...base, demo_url: 'javascript:alert(1)' }).success).toBe(false)
    expect(projectSchema.safeParse({ ...base, demo_url: 'http://x.com' }).success).toBe(false)
    expect(projectSchema.safeParse({ ...base, demo_url: 'https://x.com' }).success).toBe(true)
  })
  it('rejects year 1999', () => {
    expect(projectSchema.safeParse({ ...base, year: 1999 }).success).toBe(false)
  })
  it('accepts empty title_en', () => {
    expect(projectSchema.safeParse({ ...base, title_en: '' }).success).toBe(true)
  })
  it('requires cover_alt when a cover exists', () => {
    const r = projectSchema.safeParse({ ...base, cover_url: 'https://x.com/a.png', cover_alt: '' })
    expect(r.success).toBe(false)
  })
})
