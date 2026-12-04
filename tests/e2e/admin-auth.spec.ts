import { createClient } from '@supabase/supabase-js'
import { expect, test } from '@playwright/test'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const email = process.env.ADMIN_EMAIL!
const password = process.env.ADMIN_PASSWORD!

async function login(page: import('@playwright/test').Page, e: string, p: string) {
  await page.goto('/admin/login', { waitUntil: 'networkidle' })
  await page.getByLabel('Email').fill(e)
  await page.getByLabel('Password').fill(p)
  await page.getByRole('button', { name: 'Masuk' }).click()
}

test.describe('admin auth', () => {
  test.describe.configure({ mode: 'serial' })

  for (const path of ['/admin', '/admin/projects', '/admin/messages']) {
    test(`unauthenticated ${path} -> login`, async ({ page }) => {
      await page.goto(path)
      await expect(page).toHaveURL(/\/admin\/login/)
    })
  }

  test('wrong password shows error near form', async ({ page }) => {
    await login(page, email, 'salah-banget')
    await expect(page.locator('form [role=alert]')).toHaveText('Email atau password salah')
    await expect(page).toHaveURL(/\/admin\/login/)
  })

  test('login, logout, locked again', async ({ page }) => {
    await login(page, email, password)
    await expect(page).toHaveURL(/\/admin$/)
    await expect(page.getByRole('heading', { name: 'Ringkasan' })).toBeVisible()
    await page.getByRole('button', { name: 'Keluar' }).click()
    await expect(page).toHaveURL(/\/admin\/login/)
    await page.goto('/admin')
    await expect(page).toHaveURL(/\/admin\/login/)
  })

  test('next param is honored only for /admin paths', async ({ page }) => {
    await page.goto('/admin/login?next=https://evil.com', { waitUntil: 'networkidle' })
    await page.getByLabel('Email').fill(email)
    await page.getByLabel('Password').fill(password)
    await page.getByRole('button', { name: 'Masuk' }).click()
    await expect(page).toHaveURL(/localhost:3000\/admin$/)
  })

  test('anon signup is disabled', async () => {
    const { error } = await createClient(url, anon).auth.signUp({ email: `x${Date.now()}@example.test`, password: 'Passw0rd!123' })
    expect(error).not.toBeNull()
  })

  test('non-admin user cannot access admin', async ({ page }) => {
    const svc = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!)
    const e = `plain${Date.now()}@example.test`
    const { data, error } = await svc.auth.admin.createUser({ email: e, password: 'Passw0rd!123', email_confirm: true })
    expect(error).toBeNull()
    try {
      await login(page, e, 'Passw0rd!123')
      await expect(page.locator('form [role=alert]')).toHaveText('Email atau password salah')
      await page.goto('/admin')
      await expect(page).toHaveURL(/\/admin\/login/)
    } finally {
      await svc.auth.admin.deleteUser(data.user!.id)
    }
  })

  test('password reset request returns generic message', async ({ page }) => {
    await page.goto('/admin/reset', { waitUntil: 'networkidle' })
    await page.getByLabel('Email').fill('tidak-ada@example.test')
    await page.getByRole('button', { name: 'Kirim tautan reset' }).click()
    await expect(page.locator('form [role=status]')).toContainText('Jika email terdaftar')
  })
})
