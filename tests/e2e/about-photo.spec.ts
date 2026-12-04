import { createClient } from '@supabase/supabase-js'
import { expect, test } from '@playwright/test'

process.loadEnvFile('.env.local')
// 1x1 png
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')

test('About renders a Supabase Storage photo', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'mutates the shared profile row')
  test.setTimeout(120_000)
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
    const img = page.locator('#about img')
    // profile is cached up to 60 s (CONTENT_LIFE)
    await expect(async () => {
      await page.goto('/id', { waitUntil: 'networkidle' })
      await expect(img).toHaveAttribute('alt', alt, { timeout: 1000 })
      await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 3000 }).toBe(true)
    }).toPass({ timeout: 90_000, intervals: [2000] })
  } finally {
    await db.from('profile').update({ photo_url: orig.photo_url, photo_alt: orig.photo_alt }).eq('id', 1)
    await db.storage.from('media').remove([path])
  }
})
