import { describe, expect, it } from 'vitest'
import { contactSchema } from '@/lib/schemas/contact'

const base = { name: 'Budi', email: 'budi@example.com', message: 'Halo, saya tertarik bekerja sama.', website: '' }
const ok = (over: object) => contactSchema.safeParse({ ...base, ...over }).success

describe('contactSchema', () => {
  it('accepts a valid payload and trims', () => {
    const r = contactSchema.parse({ ...base, name: '  Budi  ' })
    expect(r.name).toBe('Budi')
  })
  it('message: 2000 chars pass, 2001 fail', () => {
    expect(ok({ message: 'a'.repeat(2000) })).toBe(true)
    expect(ok({ message: 'a'.repeat(2001) })).toBe(false)
  })
  it('message: length is counted after trim', () => {
    expect(ok({ message: ' '.repeat(12) })).toBe(false)
    expect(ok({ message: '  ' + 'a'.repeat(9) + '  ' })).toBe(false)
    expect(ok({ message: '  ' + 'a'.repeat(10) + '  ' })).toBe(true)
  })
  it('message: emoji count as one character', () => {
    expect(ok({ message: '🙂'.repeat(10) })).toBe(true)
    expect(ok({ message: '🙂'.repeat(9) })).toBe(false)
    // 9 ZWJ family emoji = 9 perceived chars (45 code points): rejected, matching what the visitor sees
    expect(ok({ message: '👨‍👩‍👧'.repeat(9) })).toBe(false)
    expect(ok({ message: '🙂'.repeat(2000) })).toBe(true)
    expect(ok({ message: '🙂'.repeat(2001) })).toBe(false)
  })
  it('message: max counts code points so it never exceeds the DB char_length check', () => {
    expect(ok({ message: '👨‍👩‍👧'.repeat(500) })).toBe(false) // 2500 code points, 500 graphemes
  })
  it('name: required, max 100', () => {
    expect(ok({ name: '   ' })).toBe(false)
    expect(ok({ name: 'a'.repeat(100) })).toBe(true)
    expect(ok({ name: 'a'.repeat(101) })).toBe(false)
  })
  it('email: format and max 254', () => {
    expect(ok({ email: 'not-an-email' })).toBe(false)
    expect(ok({ email: '' })).toBe(false)
    expect(ok({ email: `${'a'.repeat(250)}@x.co` })).toBe(false)
  })
  it('honeypot must be empty', () => {
    expect(ok({ website: 'x' })).toBe(false)
  })
})
