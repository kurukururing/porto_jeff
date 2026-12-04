import { expect, test } from '@playwright/test'

// The hero's ascii backdrop is the other canvas; it carries a testid.
const scene = (page: import('@playwright/test').Page) => page.locator('#hero canvas:not([data-testid])')
const open = (page: import('@playwright/test').Page) => page.goto('/id', { waitUntil: 'networkidle' })

test.describe('narrow viewport', () => {
  test.use({ viewport: { width: 360, height: 640 }, reducedMotion: 'no-preference' })

  test('static card, no canvas, no 3d chunk requested', async ({ page }) => {
    const bodies: Promise<string>[] = []
    page.on('response', (r) => {
      if (r.url().endsWith('.js') || r.url().includes('.js?')) bodies.push(r.text().catch(() => ''))
    })
    await open(page)
    await expect(page.locator('#hero img[src*="lanyard-static"]')).toBeAttached()
    await expect(scene(page)).toHaveCount(0)
    const js = await Promise.all(bodies)
    expect(js.some((b) => b.includes('WebGLRenderer'))).toBe(false)
  })
})

test.describe('desktop viewport', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })

  test('canvas replaces the static card and never traps scroll', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await open(page)
    const canvas = scene(page)
    await expect(page.locator('#hero img[src*="lanyard-static"]')).toBeAttached()
    await expect(canvas).toBeVisible({ timeout: 15_000 })
    await expect(canvas).toHaveCSS('touch-action', 'pan-y')
    await expect(canvas).toHaveAttribute('aria-hidden', 'true')
    expect(errors).toEqual([])
  })
})

test.describe('reduced motion', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })

  test('keeps the static card with alt text and no canvas', async ({ page }) => {
    await open(page)
    await expect(page.locator('#hero img[src*="lanyard-static"]')).toHaveAttribute('alt', /\S/)
    await expect(scene(page)).toHaveCount(0)
  })
})
