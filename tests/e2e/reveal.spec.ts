import { expect, test } from '@playwright/test'

test.describe('ui/code reveal', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/id', { waitUntil: 'networkidle' })
    await page.evaluate(() => sessionStorage.setItem('preloader-seen', '1'))
    await page.reload({ waitUntil: 'networkidle' })
  })

  test('slider moves 10% per arrow key', async ({ page }) => {
    const slider = page.getByRole('slider')
    await slider.scrollIntoViewIfNeeded()
    await slider.focus()
    const before = Number(await slider.getAttribute('aria-valuenow'))
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight')
    await expect(slider).toHaveAttribute('aria-valuenow', String(before + 30))
  })

  test('toggle button swaps the visible layer', async ({ page }) => {
    const root = page.getByTestId('ui-code-reveal')
    const btn = root.getByRole('button')
    await btn.scrollIntoViewIfNeeded()
    await expect(root).toHaveAttribute('data-view', 'ui')
    await btn.click()
    await expect(root).toHaveAttribute('data-view', 'code')
    await expect(btn).toHaveAttribute('aria-pressed', 'true')
    await btn.click()
    await expect(root).toHaveAttribute('data-view', 'ui')
  })
})
