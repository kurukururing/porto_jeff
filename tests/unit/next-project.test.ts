import { describe, expect, it } from 'vitest'
import { getNextProject } from '@/lib/next-project'

const [a, b, c] = [{ slug: 'a' }, { slug: 'b' }, { slug: 'c' }]

describe('getNextProject', () => {
  it('returns the following item', () => expect(getNextProject([a, b, c], 'b')).toBe(c))
  it('wraps to the first at the end', () => expect(getNextProject([a, b, c], 'c')).toBe(a))
  it('returns null for a single item', () => expect(getNextProject([a], 'a')).toBeNull())
  it('returns null for an unknown slug', () => expect(getNextProject([a, b], 'x')).toBeNull())
})
