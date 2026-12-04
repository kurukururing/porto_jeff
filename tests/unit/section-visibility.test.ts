import { describe, expect, it } from 'vitest'
import { sectionMode } from '@/lib/section-visibility'

describe('sectionMode', () => {
  it('shows content when not empty', () => expect(sectionMode(false, 'production')).toBe('content'))
  it('placeholder when empty in development', () =>
    expect(sectionMode(true, 'development')).toBe('placeholder'))
  it('hidden when empty in production', () => expect(sectionMode(true, 'production')).toBe('hidden'))
  it('hidden when empty in test', () => expect(sectionMode(true, 'test')).toBe('hidden'))
})
