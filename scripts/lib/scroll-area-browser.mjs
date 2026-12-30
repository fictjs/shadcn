import { expect } from '@playwright/test'

export async function checkScrollArea(page, mount, example) {
  await mount(example)
  const viewport = id => page.locator('#' + id + ' [data-radix-scroll-area-viewport]')
  for (const id of ['simple', 'explicit', 'combined']) await expect(viewport(id)).toHaveCount(1)
  await expect(viewport('simple')).toHaveCSS('overflow-y', 'scroll')
  await expect(viewport('explicit')).toHaveCSS('overflow-x', 'scroll')
  await expect(viewport('explicit')).toHaveCSS('overflow-y', 'hidden')
  await expect(viewport('combined')).toHaveCSS('overflow-x', 'scroll')
  await expect(viewport('combined')).toHaveCSS('overflow-y', 'scroll')
  await expect(page.locator('#simple [data-slot="scroll-area-thumb"]')).toBeVisible()
  await viewport('simple').press('End')
  await expect.poll(() => viewport('simple').evaluate(node => node.scrollTop)).toBeGreaterThan(0)
  await page.getByRole('button').click()
  await expect(viewport('simple').locator('p')).toHaveCount(15)
  expect(await viewport('simple').evaluate(node => node.scrollTop)).toBeGreaterThan(0)
}
