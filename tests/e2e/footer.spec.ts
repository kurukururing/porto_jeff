import { expect, test } from '@playwright/test'

for (const locale of ['id', 'en'] as const) {
  test(`compact footer (${locale})`, async ({ page }) => {
    await page.goto(`/${locale}`, { waitUntil: 'networkidle' })
    const f = page.locator('footer')
    await expect(f.getByText(new RegExp(`© ${new Date().getFullYear()} Gregorius Frederick Jefferson`))).toBeVisible()
    await expect(f.locator('a[href$="#skills"]')).toHaveAttribute('href', new RegExp(`^/${locale}/?#skills`))
    await expect(f.getByTestId('local-time')).toHaveText(/^\d{2}[:.]\d{2}$/)
    await expect(f.getByTestId('footer-mark')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    await f.getByRole('button', { name: /Kembali ke atas|Back to top/ }).click()
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  })
}
