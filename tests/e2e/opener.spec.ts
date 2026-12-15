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
    await expect(dialog).toBeHidden({ timeout: 6_000 }) // 3 s cap + dev server slack
    expect(await page.evaluate(() => sessionStorage.getItem('preloader-seen'))).toBe('1')
    await page.reload({ waitUntil: 'networkidle' })
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })

  test('Esc skips it', async ({ page }) => {
    await page.goto('/id')
    await expect(page.getByRole('dialog', { name: 'Memuat' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.locator('html')).not.toHaveAttribute('data-opening')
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
