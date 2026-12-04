import { expect, test } from '@playwright/test'

for (const [locale, headline, copy, copied] of [['id', 'Mari buat sesuatu bersama.', 'Salin email', 'Email disalin'], ['en', "Let's build something together.", 'Copy email', 'Email copied']]) {
  test(`footer (${locale})`, async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto(`/${locale}`, { waitUntil: 'networkidle' })
    const f = page.locator('footer')
    await expect(f.getByRole('heading', { name: headline })).toBeVisible()
    await expect(f.locator('a[href$="#skills"]')).toHaveAttribute('href', new RegExp(`^/${locale}/?#skills`))
    await f.getByRole('button', { name: copy }).click()
    await expect(f.getByRole('status')).toHaveText(copied)
    await f.getByRole('button', { name: /Kembali ke atas|Back to top/ }).click()
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  })
}
