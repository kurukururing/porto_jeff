import { describe, expect, it } from 'vitest'
import type { User } from '@supabase/supabase-js'
import { isAdminUser, safeNext } from '@/lib/auth'

const u = (x: Partial<User>) => x as User

describe('isAdminUser', () => {
  it('rejects null', () => expect(isAdminUser(null)).toBe(false))
  it('rejects missing role', () => expect(isAdminUser(u({ app_metadata: {} }))).toBe(false))
  it('accepts app_metadata admin', () => expect(isAdminUser(u({ app_metadata: { role: 'admin' } }))).toBe(true))
  it('rejects user_metadata admin only', () =>
    expect(isAdminUser(u({ app_metadata: {}, user_metadata: { role: 'admin' } }))).toBe(false))
})

describe('safeNext', () => {
  it('keeps admin paths', () => expect(safeNext('/admin/projects?x=1')).toBe('/admin/projects?x=1'))
  it('defaults', () => expect(safeNext(null)).toBe('/admin'))
  it.each(['https://evil.com', '//evil.com', '/admin/../x', '/adminx', '/\\evil.com', '/admin\\evil', '/admin.evil.com', '//evil.com/admin','javascript:alert(1)', '/other'])(
    'blocks %s',
    (n) => expect(safeNext(n)).toBe('/admin'),
  )
})
