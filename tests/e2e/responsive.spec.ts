import { expect, test, type Page } from '@playwright/test'

// No horizontal page overflow at any common device width (plus a landscape phone).
const SIZES = [320, 375, 414, 768, 1024, 1280, 1440, 1920].map((width) => ({ width, height: 800 })).concat({ width: 740, height: 360 })

const PUBLIC = ['/id', '/en', '/id/projects/nama-project-1', '/en/projects/nama-project-1', '/id/halaman-tidak-ada']
const ADMIN = ['/admin', '/admin/projects', '/admin/projects/new', '/admin/skills', '/admin/experiences', '/admin/credentials', '/admin/profile', '/admin/messages']

async function sweep(page: Page, paths: string[]) {
  const bad: string[] = []
  for (const path of paths) {
    await page.setViewportSize(SIZES[0])
    await page.goto(path, { waitUntil: 'networkidle' })
    for (const size of SIZES) {
      await page.setViewportSize(size)
      const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])
      if (sw > cw) bad.push(`${path} @${size.width}x${size.height}: ${sw} > ${cw}`)
    }
  }
  expect(bad).toEqual([])
}

// one browser project is enough: the sweep sets its own viewports
test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'viewport sweep runs once'))

test('public pages never scroll sideways', async ({ page }) => {
  test.setTimeout(180_000)
  await sweep(page, PUBLIC)
})

test('auth pages never scroll sideways', async ({ page }) => {
  await sweep(page, ['/admin/login', '/admin/reset'])
})

test('admin pages never scroll sideways', async ({ page }) => {
  test.setTimeout(240_000)
  await page.goto('/admin/login', { waitUntil: 'networkidle' })
  await page.getByLabel('Email').fill(process.env.ADMIN_EMAIL!)
  await page.getByLabel('Password').fill(process.env.ADMIN_PASSWORD!)
  await page.getByRole('button', { name: 'Masuk' }).click()
  await expect(page).toHaveURL(/\/admin$/)
  await page.goto('/admin/projects', { waitUntil: 'networkidle' })
  const preview = await page.locator('main a[href$="/preview"]').first().getAttribute('href')
  const edit = preview!.replace(/\/preview$/, '')
  await sweep(page, [...ADMIN, edit, preview!])
})
