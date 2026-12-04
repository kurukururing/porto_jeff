import { expect, test } from '@playwright/test'

const slug = 'uji-e2e'

test.describe('admin projects', () => {
  test.describe.configure({ mode: 'serial' })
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
    await expect(page.getByRole('row', { name: new RegExp(slug) })).toHaveCount(0)
    await page.goto('/id')
    await expect(page.getByText('Uji E2E Proyek')).toHaveCount(0)
    expect((await page.goto(`/id/projects/${slug}`))?.status()).toBe(404)
  })

  test('duplicate slug shows field error; preview shows draft', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'data-mutating flow runs once')
    await page.goto('/admin/projects/new', { waitUntil: 'networkidle' })
    await page.getByLabel('Slug').fill('nama-project-1')
    await page.getByLabel('Judul (ID)').fill('Dup')
    await page.getByLabel('Ringkasan (ID)').fill('x')
    await page.getByLabel('Peran (ID)').fill('x')
    await page.getByLabel('Tahun').fill('2025')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await expect(page.getByText('Slug sudah dipakai')).toBeVisible()

    await page.goto('/admin/projects')
    await page.getByRole('row', { name: /draft-placeholder/ }).getByRole('link', { name: 'Preview' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })
})
