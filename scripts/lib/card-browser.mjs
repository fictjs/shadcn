import { expect } from '@playwright/test'

export async function checkCard(page, mount) {
  await mount('card-spacing')
  const card = page.locator('[data-slot=card]')
  await expect(card).toHaveCSS('row-gap', '16px')
  await page.getByLabel('Spacing 8').click()
  await expect(card).toHaveCSS('row-gap', '32px')
  for (const slot of ['card-header', 'card-content', 'card-footer']) {
    await expect(page.locator('[data-slot=' + slot + ']')).toHaveCSS('padding-inline-start', '32px')
  }
  await mount('card-edge-to-edge')
  const content = await page.locator('[data-slot=card-content]').boundingBox()
  const list = await page.locator('[data-slot=card-content] > div').boundingBox()
  expect(list.width).toBeCloseTo(content.width)
  expect(list.x).toBeCloseTo(content.x)
}
