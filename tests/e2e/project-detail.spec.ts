import { expect, test } from '@playwright/test'

const headings = ['Masalah', 'Riset', 'Persona', 'Alur', 'Wireframe', 'Desain akhir', 'Hasil', 'Pembelajaran']

test('case study sections render, empty ones are hidden', async ({ page }) => {
  await page.goto('/id/projects/nama-project-4')
  for (const h of headings) await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible()
  await page.goto('/id/projects/nama-project-5')
  await expect(page.getByRole('heading', { name: 'Masalah', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Riset', exact: true })).toHaveCount(0)
})

test('links only when set; figma embed only for proto', async ({ page }) => {
  await page.goto('/id/projects/nama-project-2')
  await expect(page.getByRole('main').getByRole('link', { name: 'GitHub' })).toBeVisible()
  await expect(page.getByRole('main').getByRole('link', { name: 'Demo' })).toHaveCount(0)
  await expect(page.locator('iframe')).toHaveCount(0)
  await page.goto('/id/projects/nama-project-4')
  await expect(page.locator('iframe[title]')).toHaveCount(1)
  await page.goto('/id/projects/nama-project-5')
  await expect(page.getByRole('main').getByRole('link', { name: 'Figma' })).toBeVisible()
  await expect(page.locator('iframe')).toHaveCount(0)
})

test('breadcrumb, back link, next project, title, hreflang', async ({ page }) => {
  await page.goto('/id/projects/nama-project-4')
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText('Beranda')
  await expect(page.getByRole('link', { name: /Kembali/ })).toHaveAttribute('href', '/id#projects')
  await expect(page.getByRole('link', { name: /Project berikutnya/ })).toBeVisible()
  await expect(page).toHaveTitle(/Nama Project 4.* — Gregorius Frederick Jefferson/)
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', /\/en\/projects\/nama-project-4$/)
})

test('no og:image when cover is not set', async ({ page }) => {
  // seed covers are null; cover-less project must not emit a broken og:image
  await page.goto('/id/projects/nama-project-4')
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(0)
})

for (const slug of ['draft-placeholder', 'tidak-ada']) {
  test(`404 for ${slug}`, async ({ page }) => {
    const res = await page.goto(`/id/projects/${slug}`)
    expect(res?.status()).toBe(404)
  })
}

test('locale switch keeps the slug', async ({ page }) => {
  await page.goto('/id/projects/nama-project-4', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Ganti bahasa' }).first().click()
  await expect(page).toHaveURL(/\/en\/projects\/nama-project-4/)
})

test('navbar anchors lead home from a project page; og metadata is complete', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'desktop nav list is hidden on mobile')
  await page.goto('/id/projects/nama-project-4')
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Kontak' }).first()).toHaveAttribute('href', '/id#contact')
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Nama Project 4/)
  await expect(page.locator('meta[property="og:description"]')).toHaveCount(1)
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'id')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/id\/projects\/nama-project-4$/)
})

test.describe('motion allowed', () => {
  test.use({ reducedMotion: 'no-preference' })
  test.setTimeout(60_000)
  test.beforeEach(async ({ page }) => page.addInitScript(() => sessionStorage.setItem('preloader-seen', '1')))

  test('the cover forms on arrival and forms again on the next project', async ({ page }) => {
    await page.goto('/id/projects/nama-project-1')
    await expect(page.locator('html')).toHaveAttribute('data-scene-ready', '', { timeout: 40_000 })
    // visible: the router keeps the previous page mounted as display:none after a client navigation
    const anchor = page.locator('[data-scene="detail-cover"] [data-anchor="image"]').filter({ visible: true })
    await expect(anchor).toHaveAttribute('data-formed', '', { timeout: 10_000 })
    await page.getByRole('link', { name: /Project berikutnya/ }).click()
    await expect(page).not.toHaveURL(/nama-project-1$/)
    // Halaman baru mulai belum tersusun, lalu tersusun lagi. Jika Director tidak mengukur ulang
    // saat pathname berubah, data-formed hanya mendarat di elemen lama dan langkah terakhir gagal.
    await expect(anchor).not.toHaveAttribute('data-formed', '')
    await expect(anchor).toHaveAttribute('data-formed', '', { timeout: 10_000 })
  })

  test('a hard-loaded 404 still gets the particle scene', async ({ page }) => {
    // the 404 is served as the bare error shell and rendered on the client, so the inline flag script never runs
    await page.goto('/id/halaman-tidak-ada')
    await expect(page.locator('html')).toHaveAttribute('data-immersive', '')
    await expect(page.locator('html')).toHaveAttribute('data-scene-ready', '', { timeout: 40_000 })
    await expect(page.locator('canvas')).toHaveCount(1)
  })
})

test('404 keeps its message and a way home', async ({ page }) => {
  await page.goto('/id/halaman-tidak-ada', { waitUntil: 'networkidle' })
  await expect(page.locator('[data-anchor="text"][data-text="404"]')).toHaveAttribute('aria-hidden', 'true')
  await expect(page.getByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeVisible()
  await page.getByRole('link', { name: 'Kembali ke beranda' }).click()
  await expect(page).toHaveURL(/\/id$/)
})
