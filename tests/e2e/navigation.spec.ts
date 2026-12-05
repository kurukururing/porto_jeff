import { expect, test } from '@playwright/test'

test('locale toggle keeps the hash', async ({ page }) => {
  await page.goto('/id#projects', { waitUntil: 'networkidle' })
  const toggle = page.getByRole('button', { name: /bahasa|language/i })
  // networkidle does not guarantee hydration; a click before it is a silent no-op.
  await expect.poll(() => toggle.evaluate((el) => Object.keys(el).some((k) => k.startsWith('__reactProps$')))).toBe(true)
  await toggle.click()
  await expect(page).toHaveURL(/\/en#projects$/)
})

test.describe('mobile menu', () => {
  test.beforeEach(async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) >= 768, 'mobile only')
    await page.goto('/id', { waitUntil: 'networkidle' })
  })

  const openByKeyboard = async (page: import('@playwright/test').Page) => {
    const btn = page.getByRole('button', { name: /menu/i })
    for (let i = 0; i < 10 && !(await btn.evaluate((el) => el === document.activeElement)); i++)
      await page.keyboard.press('Tab')
    await expect(btn).toBeFocused()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    return dialog
  }

  test('Tab reaches button, Enter opens, focus is trapped, Esc closes', async ({ page }) => {
    const dialog = await openByKeyboard(page)
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab')
      expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true)
    }
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('clicking a menu link closes it and lands on the anchor', async ({ page }) => {
    const dialog = await openByKeyboard(page)
    await dialog.getByRole('link', { name: 'Project' }).click()
    await expect(dialog).toBeHidden()
    await expect(page).toHaveURL(/#projects$/)
  })

  test('widening past md closes the menu and leaves the page interactive', async ({ page }) => {
    const dialog = await openByKeyboard(page)
    await page.setViewportSize({ width: 1024, height: 700 })
    await expect(dialog).toBeHidden()
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).pointerEvents)).not.toBe('none')
  })
})
