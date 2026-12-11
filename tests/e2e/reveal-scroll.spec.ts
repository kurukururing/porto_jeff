import { createClient } from '@supabase/supabase-js'
import { expect, test } from '@playwright/test'

process.loadEnvFile('.env.local')

async function statValues() {
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
  const { data } = await db.from('profile').select('stats').eq('id', 1).single()
  return (data?.stats as { value: string }[]).slice(0, 3).map((s) => s.value)
}

test.describe('reduced motion (default)', () => {
  test('project cards are fully visible right after load and stats show DB values', async ({ page }) => {
    await page.goto('/id')
    const cards = page.locator('#projects li:has(> div > a)')
    await expect(cards.first()).toBeVisible()
    for (const c of await cards.all()) await expect(c.locator('> div')).toHaveCSS('opacity', '1')
    for (const [i, v] of (await statValues()).entries()) {
      await expect(page.getByTestId('stat-card').nth(i)).toContainText(v)
    }
  })
})

test.describe('motion allowed', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('offscreen cards reveal on scroll and stats end at the DB value', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('preloader-seen', '1'))
    await page.goto('/id', { waitUntil: 'networkidle' })
    const last = page.locator('#projects li:has(> div > a)').last()
    await expect(last.locator('[data-reveal]')).toHaveAttribute('data-reveal', 'hidden')
    await last.scrollIntoViewIfNeeded()
    await expect(last.locator('[data-reveal]')).toHaveAttribute('data-reveal', 'shown')
    await expect(last.locator('[data-reveal]')).toHaveCSS('opacity', '1')
    const stats = page.getByTestId('stat-card')
    await stats.first().scrollIntoViewIfNeeded()
    for (const [i, v] of (await statValues()).entries()) {
      await expect(stats.nth(i).locator('[data-count-final]')).toHaveText(v)
      await expect(stats.nth(i).locator('[data-count-visual]')).toHaveText(v)
    }
  })
})

test.describe('print and heading words', () => {
  test('reduced motion: heading words are visible', async ({ page }) => {
    await page.goto('/id')
    await expect(page.locator('#projects h2 .word').first()).toHaveCSS('opacity', '1')
    await expect(page.locator('#projects h2 .word').first()).toHaveCSS('transform', 'none')
  })

  test.describe('motion allowed', () => {
    test.use({ reducedMotion: 'no-preference' })

    test('section heading words reveal on scroll', async ({ page }) => {
      await page.addInitScript(() => sessionStorage.setItem('preloader-seen', '1'))
      await page.goto('/id', { waitUntil: 'networkidle' })
      const h = page.locator('#experience h2')
      await expect(h.locator('xpath=..')).toHaveAttribute('data-reveal', 'hidden')
      await h.scrollIntoViewIfNeeded()
      await expect(h.locator('xpath=..')).toHaveAttribute('data-reveal', 'shown')
      await expect(h.locator('.word').first()).toHaveCSS('opacity', '1')
    })

    test('print shows unrevealed content', async ({ page }) => {
      await page.addInitScript(() => sessionStorage.setItem('preloader-seen', '1'))
      await page.goto('/id', { waitUntil: 'networkidle' })
      const rev = page.locator('#projects li:has(> div > a)').last().locator('[data-reveal]')
      await expect(rev).toHaveAttribute('data-reveal', 'hidden')
      await page.emulateMedia({ media: 'print' })
      await expect(rev).toHaveCSS('opacity', '1')
    })
  })
})
