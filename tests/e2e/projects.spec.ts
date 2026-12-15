import { expect, test } from '@playwright/test'

const steps = (page: import('@playwright/test').Page) => page.locator('#projects [data-step]')

test('filter chips drive ?type= and the numbered steps', async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  await expect(steps(page)).toHaveCount(6)
  await expect(steps(page).first()).toContainText('01 / 06')
  await page.getByRole('button', { name: /^UI\/UX/ }).click()
  await expect(page).toHaveURL(/\?type=uiux/)
  await expect(steps(page)).toHaveCount(4)
  await expect(steps(page).first()).toContainText('01 / 04')
  await page.getByRole('button', { name: /^Semua/ }).click()
  await expect(page).not.toHaveURL(/\?/)
})

test('old links with ?q= still open with their filter', async ({ page }) => {
  await page.goto('/id?type=uiux&q=zzz', { waitUntil: 'networkidle' })
  await expect(page.getByRole('button', { name: /^UI\/UX/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(steps(page)).toHaveCount(4)
})

test('"Buka" opens the project; the cover hit-area stays out of tab order and AT', async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  const step = steps(page).first()
  await expect(step.locator('a[aria-hidden="true"]')).toHaveAttribute('tabindex', '-1')
  await step.getByRole('link', { name: /^Buka / }).click()
  await expect(page).toHaveURL(/\/id\/projects\/[^/]+$/)
})
