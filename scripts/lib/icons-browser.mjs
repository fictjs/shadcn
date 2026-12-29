import { expect } from '@playwright/test'

export async function checkIcons(page, mount) {
  await mount('icon-demo')
  const labelled = page.getByRole('img', { name: 'Photo' })
  await expect(labelled).toHaveAttribute('stroke-width', '1.5')
  await expect(labelled).toHaveAttribute('width', '32')
  expect(await labelled.locator('path').first().evaluate(el => el.namespaceURI)).toBe('http://www.w3.org/2000/svg')
  const svg = page.locator('button svg')
  await expect(svg).toHaveAttribute('aria-hidden', 'true')
  await expect(svg.locator('rect').first()).toBeAttached()
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(svg.locator('rect')).toHaveCount(0)
  await expect(svg.locator('path')).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Saved' })).toHaveAttribute('aria-pressed', 'true')
}
