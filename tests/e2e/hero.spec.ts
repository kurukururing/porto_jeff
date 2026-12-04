import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
})

test('hero shows identity and CTAs without scrolling', async ({ page }) => {
  const hero = page.locator('#hero')
  await expect(hero.getByRole('heading', { level: 1 })).toContainText('Gregorius Frederick Jefferson')
  await expect(hero.getByText('Full Stack Developer', { exact: true })).toBeInViewport()
  await expect(hero.getByText('UI/UX Designer', { exact: true })).toBeInViewport()
  await expect(hero.getByText(/Veteran/)).toBeInViewport()
  await expect(hero.getByRole('link', { name: 'Lihat Project' })).toBeInViewport()
  await expect(hero.getByRole('link', { name: 'Unduh CV' })).toBeInViewport()
})

test('"Lihat Project" scrolls to #projects', async ({ page }) => {
  await page.getByRole('link', { name: 'Lihat Project' }).click()
  await expect(page).toHaveURL(/#projects$/)
  await expect(page.locator('#projects')).toBeInViewport()
})

test('CV link downloads a pdf', async ({ page }) => {
  const cv = page.getByRole('link', { name: 'Unduh CV' }).first()
  await expect(cv).toHaveAttribute('href', /\.pdf$/)
  await expect(cv).toHaveAttribute('download', '')
})
