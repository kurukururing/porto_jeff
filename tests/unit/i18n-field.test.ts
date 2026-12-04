import { describe, expect, test } from 'vitest'
import { pick } from '@/lib/i18n-field'

describe('pick', () => {
  test('returns requested locale value', () => {
    expect(pick({ title_id: 'Halo', title_en: 'Hello' }, 'title', 'en')).toBe('Hello')
  })
  test('falls back to id when en empty', () => {
    expect(pick({ title_id: 'Halo', title_en: '' }, 'title', 'en')).toBe('Halo')
  })
  test('falls back to id when en whitespace', () => {
    expect(pick({ title_id: 'Halo', title_en: '   ' }, 'title', 'en')).toBe('Halo')
  })
  test('falls back to id when en null', () => {
    expect(pick({ title_id: 'Halo', title_en: null }, 'title', 'en')).toBe('Halo')
  })
  test('returns empty string when nothing set', () => {
    expect(pick({}, 'title', 'id')).toBe('')
  })
})
