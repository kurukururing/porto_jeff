import { describe, expect, it } from 'vitest'
import { getClientIp } from '@/lib/client-ip'
import { hashIp } from '@/lib/rate-limit'

describe('getClientIp', () => {
  it('prefers the Netlify header', () => {
    expect(getClientIp(new Headers({ 'x-nf-client-connection-ip': '9.9.9.9', 'x-forwarded-for': '1.1.1.1' }))).toBe('9.9.9.9')
  })
  it('falls back to the first x-forwarded-for entry', () => {
    expect(getClientIp(new Headers({ 'x-forwarded-for': '1.1.1.1, 2.2.2.2' }))).toBe('1.1.1.1')
  })
  it('returns unknown without headers', () => {
    expect(getClientIp(new Headers())).toBe('unknown')
  })
})

describe('hashIp', () => {
  it('is deterministic, salted, and not the raw ip', () => {
    const h = hashIp('1.1.1.1', 's')
    expect(h).toBe(hashIp('1.1.1.1', 's'))
    expect(h).toMatch(/^[0-9a-f]{64}$/)
    expect(h).not.toContain('1.1.1.1')
    expect(hashIp('1.1.1.1', 't')).not.toBe(h)
  })
})
