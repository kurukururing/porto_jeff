import { describe, expect, it } from 'vitest'
import { sectionMode } from '@/lib/section-visibility'

describe('sectionMode', () => {
  it('shows content when not empty', () => expect(sectionMode(false, 'production')).toBe('content'))
  it('placeholder when empty in development', () =>
    expect(sectionMode(true, 'development')).toBe('placeholder'))
  it('hidden when empty in production', () => expect(sectionMode(true, 'production')).toBe('hidden'))
  it('hidden when empty in test', () => expect(sectionMode(true, 'test')).toBe('hidden'))
})

describe('sectionMode with SHOW_PLACEHOLDERS', () => {
  it('placeholder when empty in production and flag on', () =>
    expect(sectionMode(true, 'production', 'true')).toBe('placeholder'))
  it('still hidden when flag is anything else', () =>
    expect(sectionMode(true, 'production', '1')).toBe('hidden'))
  it('content wins over the flag', () => expect(sectionMode(false, 'production', 'true')).toBe('content'))
})
