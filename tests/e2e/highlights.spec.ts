import { expect, test } from '@playwright/test'

for (const [locale, status, view] of [['id', 'Terbuka untuk magang & freelance', 'Lihat detail'], ['en', 'Open to internships & freelance', 'View details']]) {
  test(`highlights bento (${locale})`, async ({ page }) => {
    await page.goto(`/${locale}`, { waitUntil: 'networkidle' })
    const root = page.getByTestId('highlights')
    await expect(root).toContainText(status)
    await expect(root.getByRole('link', { name: new RegExp(view) })).toHaveAttribute('href', new RegExp(`^/${locale}/projects/.+`))
    await expect(root.getByRole('link', { name: /Hubungi saya|Get in touch/ })).toHaveAttribute('href', '#contact')
    await expect(root.getByTestId('local-time')).toHaveText(/^\d{2}[:.]\d{2}$/)
    await expect(root).toContainText('WIB')
    await expect(root).toContainText('Three.js')
  })
}

test('old UI/code reveal is gone', async ({ page }) => {
  await page.goto('/id', { waitUntil: 'networkidle' })
  await expect(page.getByTestId('ui-code-reveal')).toHaveCount(0)
})
