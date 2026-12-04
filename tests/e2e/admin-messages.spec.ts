import { createClient } from '@supabase/supabase-js'
import { expect, test } from '@playwright/test'

const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
const clean = async () => {
  const { error } = await db().from('messages').delete().eq('ip_hash', 'e2e-test')
  if (error) throw error
}

test.describe('admin messages', () => {
  test.describe.configure({ mode: 'serial' })
  // desktop only: the mobile worker's hooks would delete the desktop run's rows mid-flight
  test.beforeAll(async ({}, info) => {
    if (info.project.name !== 'desktop') return
    await clean()
    const base = { ip_hash: 'e2e-test', email: 'e2e@example.com', email_sent: false }
    const { error } = await db().from('messages').insert([
      { ...base, name: 'E2E Lama', body: 'Pesan lama untuk uji e2e', created_at: '2026-01-01T00:00:00Z' },
      { ...base, name: 'E2E Baru', body: 'Pesan baru untuk uji e2e', created_at: '2026-01-02T00:00:00Z' },
    ])
    if (error) throw error
  })
  test.afterAll(({}, info) => (info.project.name === 'desktop' ? clean() : undefined))
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login', { waitUntil: 'networkidle' })
    await page.getByLabel('Email').fill(process.env.ADMIN_EMAIL!)
    await page.getByLabel('Password').fill(process.env.ADMIN_PASSWORD!)
    await page.getByRole('button', { name: 'Masuk' }).click()
    await expect(page).toHaveURL(/\/admin$/)
  })

  test('newest first, mark read, delete, dashboard count', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'data-mutating flow runs once')
    test.setTimeout(90_000)
    const { count } = await db().from('messages').select('*', { count: 'exact', head: true }).eq('is_read', false)
    await expect(page.getByText('Pesan belum dibaca').locator('..')).toContainText(String(count))

    await page.goto('/admin/messages', { waitUntil: 'networkidle' })
    const items = page.getByRole('article')
    await expect(items.first()).toContainText('E2E Baru')
    await expect(items.nth(1)).toContainText('E2E Lama')
    await expect(items.first().getByText('Baru', { exact: true })).toBeVisible()
    await expect(items.first().getByText('Email gagal terkirim')).toBeVisible()

    await items.first().getByRole('button', { name: 'Tandai dibaca' }).click()
    await expect(items.first().getByText('Baru', { exact: true })).toHaveCount(0)
    await expect(items.first().getByRole('button', { name: 'Tandai belum dibaca' })).toBeVisible()

    await items.first().getByRole('button', { name: /^Hapus/ }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Hapus', exact: true }).click()
    await expect(page.getByRole('alertdialog')).toBeHidden()
    await expect(page.getByText('E2E Baru')).toHaveCount(0)
    await expect(page.getByText('E2E Lama')).toBeVisible()
  })
})
