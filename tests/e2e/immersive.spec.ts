/* eslint-disable @typescript-eslint/no-explicit-any -- specs read ad-hoc test hooks off window (window.__scene, init-script flags) */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { blockWebGL } from './helpers/webgl'

const html = (page: Page) => page.locator('html')
const canvas = (page: Page) => page.locator('.scene-canvas')
const ready = (page: Page) => expect(html(page)).toHaveAttribute('data-scene-ready', '', { timeout: 40_000 })

// Reveal fades text in; axe must not sample a half-faded colour.
const settled = (page: Page, sel: string) =>
  page.evaluate((s) => Promise.all(document.querySelector(s)!.getAnimations({ subtree: true })
    .filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))), sel)

test.describe('motion allowed', () => {
  test.use({ reducedMotion: 'no-preference' })
  test.setTimeout(60_000)
  test.beforeEach(async ({ page }) => page.addInitScript(() => sessionStorage.setItem('preloader-seen', '1')))

  test('flag is set before hydration and the scene comes alive', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript(() =>
      document.addEventListener('DOMContentLoaded', () => {
        ;(window as any).__flagAtDcl = document.documentElement.hasAttribute('data-immersive')
      }),
    )
    await page.goto('/id')
    expect(await page.evaluate(() => (window as any).__flagAtDcl)).toBe(true)
    await ready(page)
    await expect(canvas(page)).toHaveAttribute('aria-hidden', 'true')
    await expect(canvas(page)).toHaveCSS('pointer-events', 'none')
    expect(errors).toEqual([])
  })

  test('losing the WebGL context falls back to the plain page', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto('/id')
    await ready(page)
    await page.evaluate(() =>
      document.querySelector<HTMLCanvasElement>('.scene-canvas canvas')!.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext(),
    )
    await expect(html(page)).not.toHaveAttribute('data-immersive')
    await expect(canvas(page)).toHaveCount(0)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(html(page)).not.toHaveAttribute('data-scene-ready')
    expect(errors).toEqual([])
  })

  test('every scene gets a formation and the page bottom shows the last one', async ({ page }) => {
    await page.goto('/id')
    await ready(page)
    await expect
      .poll(() => page.evaluate(() => {
        const s = (window as any).__scene
        return s.scenes.every((x: { id: string; key: string }) => s.built[x.id] === x.key)
      }), { timeout: 20_000 })
      .toBe(true)
    await page.keyboard.press('End')
    await expect
      .poll(() => page.evaluate(() => {
        const s = (window as any).__scene
        return s.scroll.active === s.scenes.length - 1 && s.scroll.from === s.scroll.to
      }))
      .toBe(true)
  })

  test('the hero portrait and the stats feed the canvas; the fallback fades once ready', async ({ page }) => {
    await page.goto('/id')
    await ready(page)
    const portrait = page.locator('#hero [data-anchor="portrait"]')
    await expect(portrait).toHaveAttribute('data-text', 'GFJ') // seed has no photo: particles form the initials
    await expect(portrait.locator('.anchor-fallback')).toHaveCSS('opacity', '0')
    await expect(page.locator('#about [data-anchor="text"]')).toHaveCount(3)
    await expect.poll(() => page.evaluate(() => (window as any).__scene.built.hero)).toBeTruthy()
  })

  test('the camera flies forward through the projects', async ({ page }) => {
    await page.goto('/id')
    await ready(page)
    const z = () => page.evaluate(() => (window as any).__scene.camZ as number)
    const z0 = await z()
    await page.locator('#projects [data-step]').last().scrollIntoViewIfNeeded()
    await expect.poll(z).toBeLessThan(z0)
  })

  test('axe: glass project cards keep their contrast over the canvas', async ({ page }) => {
    await page.goto('/id')
    await ready(page)
    await page.locator('#projects [data-step]').first().scrollIntoViewIfNeeded()
    await settled(page, '#projects')
    const { violations } = await new AxeBuilder({ page }).include('#projects').withRules(['color-contrast', 'aria-hidden-focus']).analyze()
    expect(violations).toEqual([])
  })

  test('the experience light path follows the scroll; credentials get one frame each', async ({ page }) => {
    await page.goto('/id')
    await ready(page)
    const path = () => page.evaluate(() => (window as any).__scene.path as number)
    await page.locator('#experience [data-node]').first().scrollIntoViewIfNeeded()
    const a = await path()
    await page.locator('#experience [data-node]').last().scrollIntoViewIfNeeded()
    await expect.poll(path).toBeGreaterThan(a)
    await expect(page.locator('#credentials [data-anchor="frames"] [data-frame]')).toHaveCount(await page.locator('#credentials li').count())
  })

  test('axe: glass experience and credential cards keep their contrast over the canvas', async ({ page }) => {
    await page.goto('/id')
    await ready(page)
    for (const id of ['experience', 'credentials']) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded()
      await settled(page, `#${id}`)
      const { violations } = await new AxeBuilder({ page }).include(`#${id}`).withRules(['color-contrast', 'aria-hidden-focus']).analyze()
      expect(violations).toEqual([])
    }
  })

  test('switching filters rebuilds the fly-through even when the page height stays the same', async ({ page }) => {
    await page.goto('/id?type=fullstack')
    await ready(page)
    const key = () => page.evaluate(() => (window as any).__scene.built.projects as string | undefined)
    await expect.poll(key, { timeout: 20_000 }).toBeTruthy()
    const before = await key()
    // Lock the body height so the ResizeObserver stays quiet, like two filters with the same result count.
    // The seed gives Full Stack 3 and UI/UX 4, so without this lock the test would pass on the ResizeObserver alone.
    await page.evaluate(() => { document.body.style.minHeight = `${document.body.offsetHeight + 4000}px` })
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))) // let that resize callback pass first
    await page.getByRole('button', { name: /^UI\/UX/ }).click()
    await expect(page).toHaveURL(/type=uiux/)
    await expect.poll(key, { timeout: 20_000 }).not.toBe(before)
  })

  test('without WebGL the page is complete and static', async ({ page }) => {
    await blockWebGL(page)
    await page.goto('/id', { waitUntil: 'networkidle' })
    await expect(html(page)).not.toHaveAttribute('data-immersive')
    await expect(canvas(page)).toHaveCount(0)
    await expect(page.locator('#hero [data-anchor="portrait"] .anchor-fallback')).toBeVisible()
    await expect(page.locator('#contact').getByRole('button', { name: 'Kirim pesan' })).toBeEnabled()
  })
})

test('reduced motion: no flag, no canvas', async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  await expect(html(page)).not.toHaveAttribute('data-immersive')
  await expect(canvas(page)).toHaveCount(0)
})
