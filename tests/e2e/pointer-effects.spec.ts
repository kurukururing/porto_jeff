import { expect, test } from '@playwright/test'

const card = (page: import('@playwright/test').Page) => page.locator('#projects a[data-tilt]').first()

test.describe('reduced motion (default)', () => {
  test('pointer effects stay off and headings are visible', async ({ page }) => {
    await page.goto('/id', { waitUntil: 'networkidle' })
    const c = card(page)
    await c.scrollIntoViewIfNeeded()
    const b = (await c.boundingBox())!
    await page.mouse.move(b.x + b.width - 4, b.y + 4)
    await expect(c).toHaveCSS('transform', 'none')
    await expect(page.locator('#projects h2 .word').first()).toHaveCSS('opacity', '1')
    await expect(page.locator('#projects h2 .word').first()).toHaveCSS('transform', 'none')
  })
})

test.describe('motion allowed', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('project card tilts toward the pointer (max 6deg) and resets on leave', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('preloader-seen', '1'))
    await page.goto('/id', { waitUntil: 'networkidle' })
    const c = card(page)
    await c.scrollIntoViewIfNeeded()
    await expect(c.locator('xpath=..')).not.toHaveAttribute('data-reveal', 'hidden')
    await c.evaluate((el) => Promise.all(el.parentElement!.getAnimations({ subtree: false }).map((a) => a.finished)))
    // Stay inside the edge: at the very rim the tilted card can rotate out from under the pointer.
    const b = (await c.boundingBox())!
    await page.mouse.move(b.x + b.width * 0.9, b.y + b.height * 0.1)
    await expect.poll(() => c.evaluate((el) => parseFloat(el.style.getPropertyValue('--ry')))).toBeGreaterThan(4)
    const ry = await c.evaluate((el) => parseFloat(el.style.getPropertyValue('--ry')))
    expect(ry).toBeGreaterThan(4)
    expect(ry).toBeLessThanOrEqual(6)
    await expect(c).not.toHaveCSS('transform', 'none')
    await page.mouse.move(2, 2)
    await expect.poll(() => c.evaluate((el) => el.style.getPropertyValue('--ry'))).toBe('')
  })

  test('primary button is magnetic (<= 6px) and section heading words reveal', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('preloader-seen', '1'))
    await page.goto('/id', { waitUntil: 'networkidle' })
    const cta = page.locator('#hero [data-magnetic]')
    const b = (await cta.boundingBox())!
    await page.mouse.move(b.x + b.width - 1, b.y + b.height / 2)
    await expect.poll(() => cta.evaluate((el) => parseFloat(el.style.getPropertyValue('--tx')))).toBeGreaterThan(4)
    expect(await cta.evaluate((el) => parseFloat(el.style.getPropertyValue('--tx')))).toBeLessThanOrEqual(6)
    const h = page.locator('#experience h2')
    await expect(h.locator('xpath=..')).toHaveAttribute('data-reveal', 'hidden')
    await h.scrollIntoViewIfNeeded()
    await expect(h.locator('xpath=..')).toHaveAttribute('data-reveal', 'shown')
    await expect(h.locator('.word').first()).toHaveCSS('opacity', '1')
  })
})
