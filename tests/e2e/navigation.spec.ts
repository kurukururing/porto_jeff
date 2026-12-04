import { expect, test } from '@playwright/test'

test('locale toggle keeps the hash', async ({ page }) => {
  await page.goto('/id#projects', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /bahasa|language/i }).click()
  await expect(page).toHaveURL(/\/en#projects$/)
})

test('mobile menu opens by keyboard and Esc closes it', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 768, 'mobile only')
  await page.goto('/id', { waitUntil: 'networkidle' })
  const btn = page.getByRole('button', { name: /menu/i })
  await btn.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})
