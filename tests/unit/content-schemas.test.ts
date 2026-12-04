import { describe, expect, it } from 'vitest'
import { credentialSchema } from '@/lib/schemas/credential'
import { experienceSchema } from '@/lib/schemas/experience'
import { profileSchema } from '@/lib/schemas/profile'
import { skillSchema } from '@/lib/schemas/skill'

const stat = { value: '6', label_id: 'Project', label_en: '' }
const profile = { name: 'Nama', email: 'a@b.co', whatsapp: '', socials: {}, stats: [stat, stat, stat] }
const exp = { kind: 'work', title_id: 'Dev', org: 'PT', start_date: '2024-05-01' }

describe('profileSchema', () => {
  it('whatsapp: rejects 08123, accepts 62 numbers and empty', () => {
    expect(profileSchema.safeParse({ ...profile, whatsapp: '08123' }).success).toBe(false)
    expect(profileSchema.safeParse({ ...profile, whatsapp: '6281234567890' }).success).toBe(true)
    expect(profileSchema.safeParse({ ...profile, whatsapp: '' }).success).toBe(true)
  })
  it('rejects a bad email and non-https socials, accepts empty socials', () => {
    expect(profileSchema.safeParse({ ...profile, email: 'x' }).success).toBe(false)
    expect(profileSchema.safeParse({ ...profile, socials: { github: 'http://github.com/a' } }).success).toBe(false)
    expect(profileSchema.safeParse({ ...profile, socials: { github: '', linkedin: 'https://linkedin.com/in/a' } }).success).toBe(true)
  })
})

describe('profileSchema stats', () => {
  it('requires exactly 3 stats, each with value and ID label', () => {
    expect(profileSchema.safeParse({ ...profile, stats: [] }).success).toBe(false)
    expect(profileSchema.safeParse({ ...profile, stats: [stat, stat] }).success).toBe(false)
    expect(profileSchema.safeParse({ ...profile, stats: [stat, stat, { ...stat, value: '' }] }).success).toBe(false)
    expect(profileSchema.safeParse({ ...profile, stats: [stat, stat, { ...stat, value: 'x'.repeat(21) }] }).success).toBe(false)
  })
})

describe('experienceSchema', () => {
  it('rejects end_date before start_date, accepts equal or empty', () => {
    expect(experienceSchema.safeParse({ ...exp, end_date: '2024-04-30' }).success).toBe(false)
    expect(experienceSchema.safeParse({ ...exp, end_date: '2024-05-01' }).success).toBe(true)
    expect(experienceSchema.parse({ ...exp, end_date: '' }).end_date).toBeNull()
  })
  it('splits bullets per line, trimming and dropping blanks', () => {
    expect(experienceSchema.parse({ ...exp, bullets_id: ' a \n\n b\r\n' }).bullets_id).toEqual(['a', 'b'])
  })
})

describe('credentialSchema / skillSchema', () => {
  const cred = { kind: 'certificate', title: 'T', issuer: 'I' }
  it('verify_url must be https or empty', () => {
    expect(credentialSchema.safeParse({ ...cred, verify_url: 'http://x.co' }).success).toBe(false)
    expect(credentialSchema.safeParse({ ...cred, verify_url: 'https://x.co' }).success).toBe(true)
    expect(credentialSchema.parse({ ...cred, verify_url: '' }).verify_url).toBeNull()
  })
  it('skill needs a name and a known category', () => {
    expect(skillSchema.safeParse({ name: '', category: 'tools' }).success).toBe(false)
    expect(skillSchema.safeParse({ name: 'Git', category: 'x' }).success).toBe(false)
    expect(skillSchema.safeParse({ name: 'Git', category: 'tools' }).success).toBe(true)
  })
})
