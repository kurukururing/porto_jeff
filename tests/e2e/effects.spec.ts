import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

const field = (page: Page) => page.getByTestId('ascii-field')
const marquee = (page: Page) => page.getByTestId('marquee').locator('.marquee-track')
const ready = async (page: Page) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  await page.evaluate(() => sessionStorage.setItem('preloader-seen', '1'))
  await page.reload({ waitUntil: 'networkidle' })
}
const scrollEdge = (page: Page, bottom: boolean) =>
  page.evaluate((b) => window.scrollTo(0, b ? document.body.scrollHeight : 0), bottom)
const visibleRole = (page: Page) =>
  page.locator('#hero p [aria-hidden] > span').evaluateAll((els) => els.filter((e) => getComputedStyle(e).opacity === '1').map((e) => e.textContent))

test.describe('reduced motion', () => {
  test('canvas idle after leaving and re-entering view, marquee static, rotator fixed', async ({ page }) => {
    await ready(page)
    await scrollEdge(page, true)
    await scrollEdge(page, false)
    await expect(field(page)).toBeInViewport()
    await expect(field(page)).toHaveAttribute('data-running', 'false')
    await expect(marquee(page)).toHaveCSS('animation-play-state', 'paused')
    await expect(marquee(page)).toHaveCSS('flex-wrap', 'wrap') // wraps instead of scrolling
    expect(await visibleRole(page)).toHaveLength(1)
  })
})

test.describe('motion allowed', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('canvas runs only while visible', async ({ page }) => {
    await ready(page)
    await expect(field(page)).toHaveAttribute('data-running', 'true')
    // Scroll to the contact section, not the page bottom: on mobile the footer pushes it off-screen.
    await page.getByTestId('starfield').scrollIntoViewIfNeeded()
    await expect(field(page)).toHaveAttribute('data-running', 'false')
    await expect(page.getByTestId('starfield')).toHaveAttribute('data-running', 'true')
  })

  test('marquee pauses on hover; rotator cycles; role text stays complete', async ({ page }) => {
    await ready(page)
    await expect(marquee(page)).toHaveCSS('animation-play-state', 'running')
    await page.getByTestId('marquee').hover()
    await expect(marquee(page)).toHaveCSS('animation-play-state', 'paused')
    await expect(page.locator('#hero p .sr-only')).toContainText(/Developer.*Designer/i)
    const first = await visibleRole(page)
    await expect.poll(() => visibleRole(page), { timeout: 6000 }).not.toEqual(first)
  })
})

// Text over the canvases: axe cannot see through <canvas>, so the worst case is computed:
// a glyph at max alpha (1.0 ascii, pointer lens) under the scrim blended onto the page background.
for (const theme of ['dark', 'light'] as const) {
  test(`hero text contrast >= 4.5 over ascii field (${theme})`, async ({ page }) => {
    await ready(page)
    await page.evaluate((t) => document.documentElement.classList.toggle('dark', t === 'dark'), theme)
    await page.evaluate((t) => document.documentElement.classList.toggle('light', t === 'light'), theme)
    const ratios = await page.evaluate(() => {
      const probe = document.createElement('i')
      document.body.append(probe)
      const rgb = (v: string) => {
        probe.style.color = v
        return getComputedStyle(probe).color.match(/[\d.]+/g)!.slice(0, 3).map(Number)
      }
      const lum = (c: number[]) => {
        const [r, g, b] = c.map((x) => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      const root = getComputedStyle(document.documentElement)
      const bg = rgb(root.getPropertyValue('--background'))
      const fg = rgb(root.getPropertyValue('--foreground'))
      const scrim = Number(getComputedStyle(document.querySelector('[data-testid=ascii-scrim]')!).backgroundColor.match(/[\d.]+/g)![3])
      const cover = 1 - scrim
      const px = bg.map((b, i) => b * (1 - cover) + fg[i] * cover)
      const cr = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
      return ['--foreground', '--muted-foreground', '--brand-text'].map((v) => cr(lum(rgb(root.getPropertyValue(v))), lum(px)))
    })
    for (const r of ratios) expect(r).toBeGreaterThanOrEqual(4.5)
  })
}

test('axe: no color-contrast or aria violations on hero and skills', async ({ page }) => {
  await ready(page)
  const { violations } = await new AxeBuilder({ page }).include('#hero').include('#skills').withRules(['color-contrast', 'aria-hidden-focus', 'scrollable-region-focusable']).analyze()
  expect(violations).toEqual([])
})
