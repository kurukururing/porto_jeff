import { expect, test } from '@playwright/test'

test('link opens safely and carries the localized greeting', async ({ page }) => {
  await page.goto('/en', { waitUntil: 'networkidle' })
  const wa = page.getByRole('link', { name: 'Chat on WhatsApp' })
  await expect(wa).toHaveAttribute('href', /^https:\/\/wa\.me\/6281234567890\?text=Hello/)
  await expect(wa).toHaveAttribute('target', '_blank')
  await expect(wa).toHaveAttribute('rel', 'noopener noreferrer')
  await page.goto('/id', { waitUntil: 'networkidle' })
  await expect(page.getByRole('link', { name: 'Chat via WhatsApp' })).toHaveAttribute('href', /text=Halo/)
})

test('never overlaps the send button', async ({ page }) => {
  await page.goto('/en', { waitUntil: 'networkidle' })
  const send = page.getByRole('button', { name: 'Send message' })
  await send.scrollIntoViewIfNeeded()
  const wa = page.getByRole('link', { name: 'Chat on WhatsApp' })
  await page.waitForTimeout(300)
  if (await wa.isVisible()) {
    const a = (await wa.boundingBox())!
    const b = (await send.boundingBox())!
    expect(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y).toBe(true)
  }
})
