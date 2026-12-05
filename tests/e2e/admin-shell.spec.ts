import { expect, test, type Page } from '@playwright/test'

async function login(page: Page) {
  await page.goto('/admin/login', { waitUntil: 'networkidle' })
  await page.getByLabel('Email').fill(process.env.ADMIN_EMAIL!)
  await page.getByLabel('Password').fill(process.env.ADMIN_PASSWORD!)
  await page.getByRole('button', { name: 'Masuk' }).click()
  await expect(page).toHaveURL(/\/admin$/)
}

test.describe('admin shell drawer (mobile)', () => {
  test.use({ viewport: { width: 375, height: 700 } })
  test.beforeEach(async ({ page }) => {
    await login(page)
    await page.goto('/admin/skills', { waitUntil: 'networkidle' })
  })
  const openDrawer = async (page: Page) => {
    await page.getByRole('button', { name: 'Buka menu' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
  }

  test('wordmark link navigates and closes the drawer', async ({ page }) => {
    await openDrawer(page)
    await page.getByRole('dialog').getByRole('link', { name: /GFJ/ }).click()
    await expect(page).toHaveURL(/\/admin$/)
    await expect(page.getByRole('dialog')).toBeHidden()
  })

  test('browser back closes the drawer', async ({ page }) => {
    await openDrawer(page)
    await page.getByRole('dialog').getByRole('link', { name: 'Project' }).click()
    await expect(page).toHaveURL(/\/admin\/projects$/)
    await openDrawer(page)
    await page.goBack()
    await expect(page).toHaveURL(/\/admin\/skills$/)
    await expect(page.getByRole('dialog')).toBeHidden()
  })

  test('widening past md closes the drawer and leaves the page interactive', async ({ page }) => {
    await openDrawer(page)
    await page.setViewportSize({ width: 1024, height: 700 })
    await expect(page.getByRole('dialog')).toBeHidden()
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).pointerEvents)).not.toBe('none')
    await page.locator('aside').getByRole('link', { name: 'Pesan' }).click()
    await expect(page).toHaveURL(/\/admin\/messages$/)
  })
})

test('short desktop viewport: whole sidebar scrolls, every nav link reachable', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 420 })
  await login(page)
  const aside = page.locator('aside', { has: page.getByRole('navigation', { name: 'Admin' }) })
  await expect.poll(() => aside.evaluate((a) => a.scrollHeight > a.clientHeight)).toBe(true)
  // the nav list is never squeezed into its own tiny scroller
  for (const name of ['Ringkasan', 'Profil']) {
    const link = aside.getByRole('link', { name })
    await link.scrollIntoViewIfNeeded()
    await expect(link).toBeInViewport()
  }
  await aside.getByRole('button', { name: 'Keluar' }).scrollIntoViewIfNeeded()
  await expect(aside.getByRole('button', { name: 'Keluar' })).toBeInViewport()
})

test('admin tables stack on phones with row actions visible', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await login(page)
  for (const path of ['/admin/projects', '/admin/skills', '/admin/experiences', '/admin/credentials']) {
    await page.goto(path, { waitUntil: 'networkidle' })
    const edit = page.getByRole('link', { name: /Edit/ }).or(page.getByRole('button', { name: /^Edit/ })).first()
    await expect(edit, path).toBeInViewport()
    const del = page.getByRole('button', { name: /^Hapus/ }).first()
    const box = (await del.boundingBox())!
    expect(box.x + box.width, path).toBeLessThanOrEqual(320)
    expect(await page.locator('[data-slot=table-container]').first().evaluate((e) => e.scrollWidth <= e.clientWidth), path).toBe(true)
  }
})
