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
  test.setTimeout(60_000) // software WebGL + dev compile are slow when workers run in parallel

  test('canvas replaces the static card and never traps scroll', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await open(page)
    const canvas = scene(page)
    await expect(page.locator('#hero img[src*="lanyard-static"]')).toBeAttached()
    await expect(canvas).toBeVisible({ timeout: 40_000 })
    await expect(canvas).toHaveCSS('touch-action', 'pan-y')
    await expect(canvas).toHaveAttribute('aria-hidden', 'true')
    // The strap must enter from the top edge of the page and the stage must be tall.
    const box = (await canvas.boundingBox())!
    expect(box.y).toBeLessThanOrEqual(0)
    expect(box.height).toBeGreaterThanOrEqual(800)
    expect(errors).toEqual([])
  })
})

test.describe('chunk still loading', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
  test.setTimeout(60_000) // software WebGL + dev compile are slow when workers run in parallel

  test('static card stays put at the same height until the 3d chunk arrives', async ({ page }) => {
    let release!: () => void
    const gate = new Promise<void>((r) => (release = r))
    let held!: () => void
    const heldSeen = new Promise<void>((r) => (held = r))
    await page.route('**/_next/static/**/*.js', async (route) => {
      const res = await route.fetch()
      if ((await res.text()).includes('WebGLRenderer')) {
        held()
        await gate
      }
      await route.fulfill({ response: res })
    })
    await page.goto('/id')
    await heldSeen // the idle callback has requested the chunk
    const img = page.locator('#hero img[src*="lanyard-static"]')
    const box = img.locator('xpath=..')
    await expect(img).toBeVisible()
    const h = (await box.boundingBox())!.height
    await expect(scene(page)).toHaveCount(0)
    expect((await box.boundingBox())!.height).toBe(h)
    release()
    await expect(scene(page)).toBeVisible({ timeout: 40_000 })
    expect((await scene(page).locator('xpath=..').boundingBox())!.height).toBe(h)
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
