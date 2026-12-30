import { expect } from '@playwright/test'

export async function checkUtilities(page, mount) {
  await mount('shimmer-demo')
  const shimmer = page.getByRole('status')
  await expect(shimmer).toHaveCSS('animation-name', 'tw-shimmer')
  try {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(shimmer).toHaveCSS('animation-name', 'none')
    await expect(shimmer).toHaveCSS('background-image', 'none')
  } finally {
    await page.emulateMedia({ reducedMotion: null })
  }
  await mount('scroll-fade-demo')
  const list = page.getByRole('region')
  await expect(list).not.toHaveCSS('mask-image', 'none')
  await list.focus()
  await list.press('End')
  await expect.poll(() => list.evaluate(node => node.scrollTop)).toBeGreaterThan(0)
  await mount('scroll-fade-rtl')
  await expect(list).toHaveCSS('direction', 'rtl')
  expect(await list.evaluate(node => node.scrollWidth > node.clientWidth)).toBe(true)
  const language = page.getByLabel('Preview language')
  await language.selectOption('he')
  await expect(list).toContainText('הנדסה')
  await language.selectOption('en')
  await expect(list).toHaveCSS('direction', 'ltr')
  await expect(list).toContainText('Engineering')
  await mount('code-block-rtl')
  await expect(page.locator('[data-slot=code-block-header]')).toHaveCSS('direction', 'rtl')
  await expect(page.locator('pre')).toHaveCSS('direction', 'ltr')
  await language.selectOption('he')
  await expect(page.locator('[data-slot=code-block-title]')).toHaveText('מסוף')
  await language.selectOption('en')
  await expect(page.locator('[data-slot=code-block-title]')).toHaveText('Terminal')
  await expect(page.locator('[data-slot=code-block-header]')).toHaveCSS('direction', 'ltr')
}
