/* eslint-disable @typescript-eslint/no-explicit-any -- specs read ad-hoc test hooks off window (window.__scene) */
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
})

test('skill groups render in category order', async ({ page }) => {
  const labels = await page.locator('#skills [data-testid="skill-group"] h3').allTextContents()
  expect(labels).toEqual(['Frontend', 'Backend', 'Database', 'UI/UX', 'Tools'])
  await expect(page.locator('#skills').getByText('Membangun aplikasi web dari antarmuka hingga API dan database.')).toBeVisible()
  await expect(page.locator('#skills').getByText('Riset, wireframe, hingga prototipe yang teruji pada pengguna.')).toBeVisible()
})

test('skill clusters never overlap on desktop', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1024, 'desktop layout')
  const boxes = await page.locator('#skills [data-testid="skill-group"]').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()))
  for (const [i, a] of boxes.entries())
    for (const b of boxes.slice(i + 1)) expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top).toBe(true)
})

test('hovering or focusing a skill lights its star', async ({ page }) => {
  const hi = () => page.evaluate(() => (window as any).__scene.highlight)
  const first = page.locator('#skills [data-star]').first()
  await first.hover()
  await expect.poll(hi).toEqual({ cluster: 0, star: 0 })
  await page.mouse.move(0, 0)
  await expect.poll(hi).toEqual({ cluster: -1, star: -1 })
  await first.focus()
  await expect.poll(async () => (await hi()).cluster).toBe(0)
})

test('axe: no color-contrast or aria violations on the home page', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page })
    .include('#hero').include('#about').include('#skills').include('#projects')
    .include('#experience').include('#credentials').include('#contact').include('footer')
    .withRules(['color-contrast', 'aria-hidden-focus', 'scrollable-region-focusable'])
    .analyze()
  expect(violations).toEqual([])
})

test('experience lists latest start_date first and shows Sekarang for open end', async ({ page }) => {
  const first = page.locator('#experience li').first()
  await expect(first).toContainText('[Proyek kampus]')
  await expect(first).toContainText('Sekarang')
})

test('credential opens lightbox, Esc closes and returns focus; verify only when set', async ({ page }) => {
  const items = page.locator('#credentials li')
  await expect(items.nth(0).getByRole('link', { name: 'Verifikasi' })).toHaveAttribute('target', '_blank')
  await expect(items.nth(1).getByRole('link', { name: 'Verifikasi' })).toHaveCount(0)
  const card = items.nth(0).getByRole('button', { name: /Nama Sertifikat 1/ })
  await card.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(dialog).toContainText('2 / 3')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(items.nth(0).getByRole('button', { name: /Nama Sertifikat 1/ })).toBeFocused()
})
