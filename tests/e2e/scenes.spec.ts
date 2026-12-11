import { expect, test, type Page } from '@playwright/test'

const indicator = (page: Page) => page.getByTestId('scene-indicator')

test('scenes are numbered and the indicator follows the scroll', async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  await expect(page.locator('[data-scene][data-label]')).toHaveCount(7)
  await expect(indicator(page)).toHaveText('01 / 07 · Beranda')
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await expect(indicator(page)).toHaveText('07 / 07 · Kontak')
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'contact')
})

test('scenes of a page the router keeps hidden do not count', async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  await expect(indicator(page)).toHaveText('01 / 07 · Beranda')
  // client navigation keeps the home page mounted but display:none (<Activity>)
  await page.locator('#projects').getByRole('link').first().click()
  await expect(page).toHaveURL(/\/id\/projects\//)
  await expect(indicator(page)).toHaveCount(0)
  await page.goBack()
  await expect(indicator(page)).toHaveText(/^\d\d \/ 07 · /)
})

test.describe('smooth scroll', () => {
  test.use({ reducedMotion: 'no-preference' })
  test.beforeEach(async ({ page }) => page.addInitScript(() => sessionStorage.setItem('preloader-seen', '1')))

  test('menu link lands on the section; Back returns to the top', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 768, 'desktop menu')
    await page.goto('/id', { waitUntil: 'networkidle' })
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Kontak', exact: true }).click()
    await expect(page).toHaveURL(/\/id#contact$/)
    await expect(indicator(page)).toHaveText('07 / 07 · Kontak')
    await page.goBack()
    await expect(page).toHaveURL(/\/id$/)
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(50)
  })

  test('a project opened mid-scroll starts at the top', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 768, 'wheel on desktop')
    await page.goto('/id', { waitUntil: 'networkidle' })
    await page.mouse.wheel(0, 2500)
    // dispatched: an actionable click waits for the card to stop moving, i.e. for the easing to end
    await page.locator('#projects').getByRole('link').first().dispatchEvent('click')
    await expect(page).toHaveURL(/\/id\/projects\/[^/]+$/)
    // read two frames later: a smooth scroll still running would by then have undone Next's scroll to top
    await expect.poll(() => page.evaluate(() => new Promise<number>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(scrollY)))))).toBeLessThanOrEqual(50)
  })

  test('a deep link lands on its section', async ({ page }) => {
    await page.goto('/id#experience', { waitUntil: 'networkidle' })
    await expect(page.locator('#experience')).toBeInViewport()
    await expect(indicator(page)).toHaveText('05 / 07 · Pengalaman')
  })

  test('the page does not scroll behind an open dialog', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 768, 'wheel on desktop')
    await page.goto('/id', { waitUntil: 'networkidle' })
    await page.locator('#credentials').getByRole('button', { name: /Nama Sertifikat 1/ }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    const before = await page.evaluate(() => scrollY)
    await page.mouse.wheel(0, 800)
    await page.waitForTimeout(400)
    expect(await page.evaluate(() => scrollY)).toBe(before)
  })
})
