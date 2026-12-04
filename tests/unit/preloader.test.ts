import { expect, test } from 'vitest'
import { DURATION } from '@/components/effects/Preloader'

test('preloader finishes within the DESIGN 2000ms cap', () => {
  expect(DURATION).toBeLessThanOrEqual(2000)
})
