import { expect, test } from '@playwright/test'

// Global config sets reducedMotion: 'reduce' so other specs are not blocked by the overlay.
test.use({ reducedMotion: 'no-preference' })

const overlay = (page: import('@playwright/test').Page) => page.getByRole('dialog', { name: /Design/ })

test('shows on first visit and disappears within 2.1s', async ({ page }) => {
  await page.goto('/id')
  await expect(overlay(page)).toBeVisible()
  await expect(overlay(page)).toBeHidden({ timeout: 2100 })
})

test('skip hides it immediately', async ({ page }) => {
  await page.goto('/id')
  await page.getByRole('button', { name: 'Lewati' }).click()
  await expect(overlay(page)).toBeHidden({ timeout: 500 })
})

test('does not show again in the same session', async ({ page }) => {
  await page.goto('/id')
  await page.getByRole('button', { name: 'Lewati' }).click()
  await page.reload()
  await page.waitForTimeout(300)
  await expect(overlay(page)).toHaveCount(0)
})

test('is skipped with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/id')
  await page.waitForTimeout(300)
  await expect(overlay(page)).toHaveCount(0)
})
