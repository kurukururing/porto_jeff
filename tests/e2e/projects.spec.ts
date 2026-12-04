import { expect, test } from '@playwright/test'

test('filter, search, empty state and URL sync', async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  const cards = page.locator('#projects a[href*="/projects/"]')
  await expect(cards).toHaveCount(6)
  await page.getByRole('button', { name: /^UI\/UX/ }).click()
  await expect(page).toHaveURL(/\?type=uiux/)
  await expect(cards).toHaveCount(4)
  await page.getByRole('searchbox').fill('zzz')
  await expect(page.getByText('Tidak ada project yang cocok.')).toBeVisible()
  await page.getByRole('button', { name: 'Reset filter' }).click()
  await expect(page).not.toHaveURL(/\?/)
  await expect(cards).toHaveCount(6)
})

test('filter persists on reload', async ({ page }) => {
  await page.goto('/id?type=uiux&q=', { waitUntil: 'networkidle' })
  await expect(page.getByRole('button', { name: /^UI\/UX/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#projects a[href*="/projects/"]')).toHaveCount(4)
})
