import type { Page } from '@playwright/test'

/** Simulates a device without WebGL: every webgl* context request returns null. */
export async function blockWebGL(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: unknown) {
      return type.startsWith('webgl') ? null : getContext.call(this, type, options)
    } as typeof getContext
  })
}
