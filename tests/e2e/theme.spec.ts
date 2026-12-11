import { expect, test } from '@playwright/test'

test('public pages stay dark even with a stored light theme', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'light'))
  for (const path of ['/id', '/en/projects/nama-project-1', '/id/halaman-tidak-ada']) {
    await page.goto(path)
    await expect(page.locator('html')).toHaveClass(/(^|\s)dark(\s|$)/)
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(7, 9, 15)')
  }
  await expect(page.getByRole('button', { name: /tema|theme/i })).toHaveCount(0)
})
