/* eslint-disable @typescript-eslint/no-explicit-any -- reads the window.__scene test hook */
import { createClient } from '@supabase/supabase-js'
import { expect, test } from '@playwright/test'

process.loadEnvFile('.env.local')
// 8x8 png: the hero <Image fill> uses w-descriptors, so a 1x1 source reports naturalWidth floor(680/750) = 0
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR42mPIW/EfK2IYWhIA7IWFQaIHp4gAAAAASUVORK5CYII=', 'base64')

test('an uploaded photo shows in the hero and feeds the particle portrait', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'mutates the shared profile row')
  test.setTimeout(180_000)
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
  const path = `test/about-${Date.now()}.png`
  const up = await db.storage.from('media').upload(path, PNG, { contentType: 'image/png' })
  expect(up.error).toBeNull()
  const url = db.storage.from('media').getPublicUrl(path).data.publicUrl
  const { data: orig, error: origErr } = await db.from('profile').select('photo_url, photo_alt').eq('id', 1).single()
  if (origErr || !orig) throw origErr ?? new Error('profile row missing')
  const alt = `about-photo-${Date.now()}`
  try {
    await db.from('profile').update({ photo_url: url, photo_alt: alt }).eq('id', 1)
    const img = page.locator('#hero [data-anchor="portrait"] img')
    // profile is cached up to 60 s (CONTENT_LIFE)
    await expect(async () => {
      await page.goto('/id', { waitUntil: 'networkidle' })
      await expect(img).toHaveAttribute('alt', alt, { timeout: 1000 })
      await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 3000 }).toBe(true)
    }).toPass({ timeout: 90_000, intervals: [2000] })

    // Canvas live: the same photo must be sampled via /_next/image, not fall back to the initials.
    const fallbacks: string[] = []
    page.on('console', (m) => {
      if (m.type() === 'warning' && m.text().includes('[scene]')) fallbacks.push(m.text())
    })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.addInitScript(() => sessionStorage.setItem('preloader-seen', '1'))
    await page.goto('/id')
    await expect(page.locator('html')).toHaveAttribute('data-scene-ready', '', { timeout: 40_000 })
    await expect(page.locator('#hero [data-anchor="portrait"]')).toHaveAttribute('data-src', url)
    await expect
      .poll(() => page.evaluate(() => {
        const s = (window as any).__scene
        return s.scenes.every((x: { id: string; key: string }) => s.built[x.id] === x.key)
      }), { timeout: 20_000 })
      .toBe(true)
    expect(fallbacks).toEqual([])
  } finally {
    await db.from('profile').update({ photo_url: orig.photo_url, photo_alt: orig.photo_alt }).eq('id', 1)
    await db.storage.from('media').remove([path])
  }
})
