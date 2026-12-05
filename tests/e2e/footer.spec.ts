import { expect, test } from '@playwright/test'

for (const [locale, headline, copy, copied, status] of [
  ['id', 'Mari buat sesuatu bersama.', 'Salin email', 'Email disalin', 'Terbuka untuk magang & freelance'],
  ['en', "Let's build something together.", 'Copy email', 'Email copied', 'Open to internships & freelance'],
]) {
  test(`footer (${locale})`, async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto(`/${locale}`, { waitUntil: 'networkidle' })
    const f = page.locator('footer')
    await expect(f.getByRole('heading', { name: headline })).toBeVisible()
    await expect(f.getByText(status)).toBeVisible()
    await expect(f.getByTestId('local-time')).toHaveText(/^\d{2}[:.]\d{2}$/)
    await expect(f.getByRole('link', { name: /Hubungi saya|Contact me/ })).toHaveAttribute('href', new RegExp(`^/${locale}/?#contact`))
    await expect(f.locator('a[href$="#skills"]')).toHaveAttribute('href', new RegExp(`^/${locale}/?#skills`))
    // decorative wordmark: hidden from AT, fully painted (no scroll wipe) under reduced motion, no page overflow
    const mark = f.getByTestId('footer-mark')
    await expect(mark).toHaveAttribute('aria-hidden', 'true')
    await expect(mark.locator('.footer-mark-fill')).toHaveCSS('animation-name', 'none')
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    await f.getByRole('button', { name: copy }).click()
    await expect(f.getByRole('status')).toHaveText(copied)
    await f.getByRole('button', { name: /Kembali ke atas|Back to top/ }).click()
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  })
}
