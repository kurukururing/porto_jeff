import { createClient } from '@supabase/supabase-js'
import { expect, test } from '@playwright/test'

const slug = 'uji-e2e'
const dup = 'tmp-dup-e2e'
const draft = 'tmp-draft-e2e'
const slugs = [slug, dup, draft]
const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
const clean = async () => {
  const { error } = await db().from('projects').delete().in('slug', slugs)
  if (error) throw error
}

test.describe('admin projects', () => {
  test.describe.configure({ mode: 'serial' })
  // self-healing: a failed earlier run must not leave rows that break re-runs or other specs
  // desktop only: the mobile worker's hooks would delete the desktop run's rows mid-flight
  test.beforeAll(({}, info) => (info.project.name === 'desktop' ? clean() : undefined))
  test.afterAll(({}, info) => (info.project.name === 'desktop' ? clean() : undefined))
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login', { waitUntil: 'networkidle' })
    await page.getByLabel('Email').fill(process.env.ADMIN_EMAIL!)
    await page.getByLabel('Password').fill(process.env.ADMIN_PASSWORD!)
    await page.getByRole('button', { name: 'Masuk' }).click()
    await expect(page).toHaveURL(/\/admin$/)
  })

  test('draft hidden, publish shows, delete confirms and 404s', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'data-mutating flow runs once')
    test.setTimeout(90_000) // dev-mode compiles on first visit
    await page.goto('/admin/projects/new', { waitUntil: 'networkidle' })
    await page.getByLabel('Slug').fill(slug)
    await page.getByLabel('Judul (ID)').fill('Uji E2E Proyek')
    await page.getByLabel('Ringkasan (ID)').fill('Ringkasan uji')
    await page.getByLabel('Peran (ID)').fill('Developer')
    await page.getByLabel('Tahun').fill('2025')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await expect(page).toHaveURL(/\/admin\/projects$/)
    await expect(page.getByRole('row', { name: new RegExp(slug) })).toBeVisible()

    await page.goto('/id')
    await expect(page.getByText('Uji E2E Proyek')).toHaveCount(0)

    await page.goto('/admin/projects')
    await page.getByRole('row', { name: new RegExp(slug) }).getByRole('link', { name: 'Edit' }).click()
    await page.waitForLoadState('networkidle')
    await page.getByLabel('Status').click()
    await page.getByRole('option', { name: 'Published' }).click()
    await page.getByRole('button', { name: 'Simpan' }).click()
    await expect(page).toHaveURL(/\/admin\/projects$/)
    await page.goto('/id')
    await expect(page.getByText('Uji E2E Proyek').first()).toBeVisible()

    await page.goto('/admin/projects', { waitUntil: 'networkidle' })
    await page.getByRole('row', { name: new RegExp(slug) }).getByRole('button', { name: 'Hapus' }).click()
    await expect(page.getByRole('alertdialog')).toBeVisible()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Hapus' }).click()
    // the open dialog aria-hides the table, so a row query is vacuously empty; the dialog closes only once the action finished
    await expect(page.getByRole('alertdialog')).toBeHidden()
    await expect(page.getByRole('row', { name: new RegExp(slug) })).toHaveCount(0)
    await page.goto('/id')
    await expect(page.getByText('Uji E2E Proyek')).toHaveCount(0)
    expect((await page.goto(`/id/projects/${slug}`))?.status()).toBe(404)
  })

  test('duplicate slug shows field error; preview shows draft', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'data-mutating flow runs once')
    const row = { type: 'fullstack' as const, status: 'draft' as const, title_id: 'Tmp', summary_id: 'x', role_id: 'x', year: 2025 }
    const { error } = await db().from('projects').insert([{ ...row, slug: dup }, { ...row, slug: draft }])
    if (error) throw error
    await page.goto('/admin/projects/new', { waitUntil: 'networkidle' })
    await page.getByLabel('Slug').fill(dup)
    await page.getByLabel('Judul (ID)').fill('Dup')
    await page.getByLabel('Ringkasan (ID)').fill('x')
    await page.getByLabel('Peran (ID)').fill('x')
    await page.getByLabel('Tahun').fill('2025')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await expect(page.getByText('Slug sudah dipakai')).toBeVisible()

    await page.goto('/admin/projects')
    await page.getByRole('row', { name: new RegExp(draft) }).getByRole('link', { name: 'Preview' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })
})
