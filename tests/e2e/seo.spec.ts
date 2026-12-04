import { expect, test } from '@playwright/test'

test('sitemap lists project urls with hreflang alternates', async ({ request }) => {
  const res = await request.get('/sitemap.xml')
  expect(res.status()).toBe(200)
  const xml = await res.text()
  expect(xml).toContain('/en/projects/')
  expect(xml).toContain('hreflang')
})

test('robots disallows admin and points to sitemap', async ({ request }) => {
  const txt = await (await request.get('/robots.txt')).text()
  expect(txt).toContain('Disallow: /admin')
  expect(txt).toContain('sitemap.xml')
})

test('unknown path under a locale is a 404 with a link home', async ({ page }) => {
  const res = await page.goto('/id/halaman-acak')
  expect(res?.status()).toBe(404)
  await expect(page.getByRole('link', { name: 'Kembali ke beranda' })).toHaveAttribute('href', '/id')
})

test('html lang follows locale and home exposes hreflang + og', async ({ page }) => {
  await page.goto('/en')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('link[rel="alternate"][hreflang="id"]')).toHaveCount(1)
  await expect(page.locator('meta[property="og:title"]')).toHaveCount(1)
})

test('contact section has labelled fields and a hidden honeypot', async ({ page }) => {
  await page.goto('/en', { waitUntil: 'networkidle' })
  for (const l of ['Name', 'Email', 'Message']) await expect(page.getByLabel(l, { exact: true })).toBeVisible()
  await expect(page.locator('input[name="website"]')).toHaveAttribute('tabindex', '-1')
})

test('path outside any locale redirects into the localized 404', async ({ page }) => {
  const res = await page.goto('/halaman-acak')
  expect(res?.status()).toBe(404)
  await expect(page).toHaveURL(/\/id\/halaman-acak$/)
  await expect(page.getByRole('link', { name: 'Kembali ke beranda' })).toBeVisible()
})
