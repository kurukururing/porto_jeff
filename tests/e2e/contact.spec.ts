import { createClient } from '@supabase/supabase-js'
import { expect, test } from '@playwright/test'
import { hashIp } from '../../src/lib/rate-limit'

const IP = '198.51.100.9'
const marker = `e2e-contact-${Date.now()}`
const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
const hash = () => hashIp(IP, process.env.RATE_LIMIT_SALT!)
const clean = async () => {
  const { error } = await db().from('messages').delete().eq('ip_hash', hash())
  if (error) throw error
}

test.describe('contact form', () => {
  test.describe.configure({ mode: 'serial' })
  test.use({ extraHTTPHeaders: { 'x-forwarded-for': IP } })
  // desktop only: both projects share one IP hash and would trip each other's rate limit
  test.beforeAll(async ({}, info) => {
    if (info.project.name === 'desktop') await clean()
  })
  test.afterAll(async ({}, info) => {
    if (info.project.name === 'desktop') await clean()
  })
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop'))

  test('validates, sends, then rate limits', async ({ page }) => {
    await page.goto('/id#contact', { waitUntil: 'networkidle' })
    const form = page.locator('form').filter({ has: page.getByRole('button', { name: 'Kirim pesan' }) })
    const send = form.getByRole('button', { name: 'Kirim pesan' })

    await send.click()
    for (const n of ['name', 'email', 'message']) {
      const input = form.locator(`[name=${n}]`)
      await expect(input).toHaveAttribute('aria-invalid', 'true')
      await expect(page.locator(`#${n}-error`)).toBeVisible()
      await expect(input).toHaveAttribute('aria-describedby', `${n}-error`)
    }

    const fill = async () => {
      await form.locator('[name=name]').fill('Penguji E2E')
      await form.locator('[name=email]').fill('e2e@example.com')
      await form.locator('[name=message]').fill(`Pesan uji ${marker} dari e2e`)
      await send.click()
    }
    await fill()
    await expect(page.getByRole('status').filter({ hasText: 'Terima kasih' })).toBeVisible()
    await expect(form.locator('[name=name]')).toHaveValue('')
    await expect(form.locator('[name=message]')).toHaveValue('')
    const { data } = await db().from('messages').select('email_sent').eq('ip_hash', hash()).like('body', `%${marker}%`)
    expect(data).toEqual([{ email_sent: false }]) // no RESEND_API_KEY locally

    await fill()
    await expect(page.getByRole('status').filter({ hasText: 'Terima kasih' })).toBeVisible()
    await fill()
    await expect(page.getByRole('status').filter({ hasText: 'Terima kasih' })).toBeVisible()
    await fill() // 4th within 10 minutes
    await expect(page.getByRole('alert').filter({ hasText: 'Terlalu banyak pesan' })).toBeVisible()
    await expect(form.locator('[name=message]')).toHaveValue(`Pesan uji ${marker} dari e2e`) // kept on error
  })
})

test('contact card carries email, WhatsApp, CV and the decorative greeting', async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  const c = page.locator('#contact')
  const hello = c.locator('[data-anchor="text"]')
  await expect(hello).toHaveAttribute('data-text', 'Halo.')
  await expect(hello).toHaveAttribute('aria-hidden', 'true')
  await expect(c.locator('a[href^="mailto:"]')).toBeVisible()
  await expect(c.locator('a[href^="https://wa.me/"]')).toBeVisible()
  await expect(c.getByRole('link', { name: 'Unduh CV' })).toBeVisible()
})
