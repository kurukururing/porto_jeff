import { expect, test } from '@playwright/test'
import { blockWebGL } from './helpers/webgl'

test.describe('motion allowed', () => {
  test.use({ reducedMotion: 'no-preference' })
  test.setTimeout(60_000)

  test('first visit shows the counter, closes within the 3 s cap, once per session', async ({ page }) => {
    await page.goto('/id')
    const dialog = page.getByRole('dialog', { name: 'Memuat' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Lewati' })).toBeFocused()
    await expect(dialog.getByTestId('opener-count')).toHaveText(/^\d{3}$/)
    await expect(page.locator('main')).toHaveAttribute('inert', '')
    await expect(dialog).toBeHidden({ timeout: 6_000 }) // 3 s cap + dev server slack
    expect(await page.evaluate(() => sessionStorage.getItem('preloader-seen'))).toBe('1')
    await expect(page.locator('[inert]')).toHaveCount(0)
    await page.reload({ waitUntil: 'networkidle' })
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })

  test('Esc skips it', async ({ page }) => {
    await page.goto('/id')
    await expect(page.getByRole('dialog', { name: 'Memuat' })).toBeVisible()
    await page.keyboard.press('Escape')
    // the 3 s cap counts from mount (before visible): closing within 2 s of the press proves Esc, fade + load lag included
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 2_000 })
    await expect(page.locator('html')).not.toHaveAttribute('data-opening')
  })

  test('Skip closes it', async ({ page }) => {
    await page.goto('/id')
    await page.getByRole('dialog', { name: 'Memuat' }).getByRole('button', { name: 'Lewati' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 2_000 })
    expect(await page.evaluate(() => sessionStorage.getItem('preloader-seen'))).toBe('1')
  })

  test('a stalled scene still closes at the 3 s cap', async ({ page }) => {
    // Fonts never arrive: the hero's text formation awaits document.fonts.load, so readiness never reaches 1.
    // Relies on the seed profile having photo_url = null: with a photo the portrait is an image, not text, and nothing stalls.
    await page.route('**/*.woff2', () => {})
    await page.goto('/id', { waitUntil: 'commit' })
    const dialog = page.getByRole('dialog', { name: 'Memuat' })
    await expect(dialog).toBeVisible()
    const shownAt = Date.now()
    await expect(dialog).toBeHidden({ timeout: 6_000 })
    expect(Date.now() - shownAt).toBeGreaterThan(2_000)
  })

  test('no WebGL: no opener', async ({ page }) => {
    await blockWebGL(page)
    await page.goto('/id', { waitUntil: 'networkidle' })
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })
})

test('reduced motion: no opener', async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  await expect(page.getByRole('dialog')).toHaveCount(0)
})
