import { expect, type Page, test } from '@playwright/test'
import { blockWebGL } from './helpers/webgl'

// Global config sets reducedMotion: 'reduce' so other specs are not blocked by the overlay.
test.use({ reducedMotion: 'no-preference' })
// keep the scene chunks out of the overlay's fixed-timer race (spec is deleted in Task 8)
test.beforeEach(({ page }) => blockWebGL(page))

const overlay = (page: Page) => page.getByRole('dialog', { name: 'Memuat' })
const hydrated = (page: Page) =>
  page.waitForFunction(() =>
    [...document.querySelectorAll('button')].some((b) => Object.keys(b).some((k) => k.startsWith('__reactProps'))),
  )

test('shows on first visit and then disappears', async ({ page }) => {
  await page.goto('/id')
  await expect(overlay(page)).toBeVisible()
  // 2000ms budget is asserted on DURATION in tests/unit/preloader.test.ts; wide timeout absorbs dev-server jank
  await expect(overlay(page)).toBeHidden({ timeout: 4000 })
})

test('skip hides it immediately', async ({ page }) => {
  await page.goto('/id')
  await page.getByRole('button', { name: 'Lewati' }).click()
  await expect(overlay(page)).toBeHidden({ timeout: 500 })
})

test('does not show again in the same session', async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Lewati' }).click()
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('preloader-seen'))).toBe('1')
  await page.reload({ waitUntil: 'networkidle' })
  await hydrated(page)
  await expect(overlay(page)).toHaveCount(0)
})

test('is skipped with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/id', { waitUntil: 'networkidle' })
  await hydrated(page)
  await expect(overlay(page)).toHaveCount(0)
})
