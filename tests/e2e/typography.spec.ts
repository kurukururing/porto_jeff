import { expect, test } from '@playwright/test'

const SHORT_HOME_LOCALES = ['id', 'en'] as const

async function assertNoClip(page: import('@playwright/test').Page) {
  // page never scrolls sideways
  const doc = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }))
  expect(doc.sw).toBeLessThanOrEqual(doc.cw)
  // heading / gradient / button boxes hold their own text
  const clipped = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('h1, h2, h3, .text-gradient, main a[class*="rounded-pill"], main button')]
      .filter((el) => el.offsetParent !== null && !el.closest('[aria-hidden="true"]'))
      .filter((el) => el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight + 1)
      .map((el) => `${el.tagName}.${el.className.slice(0, 40)}: ${el.textContent?.slice(0, 30)}`),
  )
  expect(clipped).toEqual([])
}

for (const locale of SHORT_HOME_LOCALES) {
  test(`home ${locale}: no horizontal overflow or clipped headings`, async ({ page }) => {
    await page.goto(`/${locale}`, { waitUntil: 'networkidle' })
    await assertNoClip(page)
  })
}

test('gradient word reserves room for italic overhang and descenders', async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  const pad = await page.locator('h1 .text-gradient').evaluate((el) => {
    const s = getComputedStyle(el)
    return { right: parseFloat(s.paddingRight), bottom: parseFloat(s.paddingBottom) }
  })
  expect(pad.right).toBeGreaterThan(0)
  expect(pad.bottom).toBeGreaterThan(0)
})

test('project detail has no overflow or clipped headings', async ({ page }) => {
  await page.goto('/en', { waitUntil: 'networkidle' })
  const href = await page.locator('a[href*="/projects/"]').first().getAttribute('href')
  await page.goto(href!, { waitUntil: 'networkidle' })
  await assertNoClip(page)
})

test('anchor jump leaves the heading below the fixed navbar', async ({ page }) => {
  await page.goto('/id#skills', { waitUntil: 'networkidle' })
  const top = await page.locator('#skills h2').evaluate((el) => el.getBoundingClientRect().top)
  const nav = await page.locator('header nav').evaluate((el) => el.getBoundingClientRect().bottom)
  expect(top).toBeGreaterThan(nav)
})

test('admin login has no overflow or clipped headings', async ({ page }) => {
  await page.goto('/admin/login', { waitUntil: 'networkidle' })
  await assertNoClip(page)
})
