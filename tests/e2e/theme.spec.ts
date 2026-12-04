import { expect, test } from '@playwright/test'

const bg = (page: import('@playwright/test').Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor)

test('default theme is dark', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveClass(/dark/)
  expect(await bg(page)).toBe('rgb(7, 9, 15)')
})

test('theme choice persists across reload', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /tema|theme/i }).click()
  await expect(page.locator('html')).not.toHaveClass(/dark/)
  await page.reload()
  await expect(page.locator('html')).not.toHaveClass(/dark/)
  expect(await bg(page)).toBe('rgb(246, 245, 242)')
})

test('no theme flash on load', async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      ;(window as unknown as { __cls: string }).__cls = document.documentElement.className
    })
  })
  await page.goto('/')
  const early = await page.evaluate(() => (window as unknown as { __cls: string }).__cls)
  expect(early).toMatch(/dark/)
})
