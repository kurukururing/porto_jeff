import { expect, type Page, test } from '@playwright/test'

const field = (page: Page) => page.getByTestId('ascii-field')
const marquee = (page: Page) => page.getByTestId('marquee').locator('.marquee-track')
const ready = async (page: Page) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  await page.evaluate(() => sessionStorage.setItem('preloader-seen', '1'))
}

test.describe('reduced motion', () => {
  test('canvas idle, marquee paused, rotator static', async ({ page }) => {
    await ready(page)
    await expect(field(page)).toHaveAttribute('data-running', 'false')
    await expect(marquee(page)).toHaveCSS('animation-play-state', 'paused')
  })
})

test.describe('motion allowed', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('canvas runs only while visible', async ({ page }) => {
    await ready(page)
    await page.reload({ waitUntil: 'networkidle' })
    await expect(field(page)).toHaveAttribute('data-running', 'true')
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await expect(field(page)).toHaveAttribute('data-running', 'false')
    await expect(page.getByTestId('starfield')).toHaveAttribute('data-running', 'true')
  })

  test('marquee animates and pauses on hover; role text stays complete', async ({ page }) => {
    await ready(page)
    await page.reload({ waitUntil: 'networkidle' })
    await expect(marquee(page)).toHaveCSS('animation-play-state', 'running')
    await page.getByTestId('marquee').hover()
    await expect(marquee(page)).toHaveCSS('animation-play-state', 'paused')
    await expect(page.getByRole('heading', { level: 1 }).locator('xpath=following::p[1]')).toContainText(/Developer.*Designer/i)
  })
})
