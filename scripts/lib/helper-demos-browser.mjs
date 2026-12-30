import { expect } from '@playwright/test'

export async function checkHelperDemos(page, mount) {
  await mount('render-element-demo')
  const host = page.getByRole('button')
  await host.click()
  await expect(host).toHaveAttribute('aria-pressed', 'true')
  await expect(host).toBeFocused()
  await expect(host).toHaveText('Remove bookmark')
  await mount('utils-demo')
  await page.getByRole('button', { name: 'Add' }).dblclick()
  await expect(page.locator('output')).toHaveText('10,000 of 10,000 requests')
  const viewport = page.viewportSize()
  try {
    await page.setViewportSize({ width: 767, height: 800 })
    await mount('is-mobile-demo')
    await page.getByRole('button').click()
    await page.setViewportSize({ width: 768, height: 800 })
    await expect(page.locator('output')).toContainText('Now: Wide · Last measurement: Compact')
    await page.getByRole('button').click()
    await expect(page.locator('output')).toContainText('Now: Wide · Last measurement: Wide')
    await mount('use-mobile-demo')
    await expect(page.getByText('Desktop navigation')).toBeVisible()
    await page.setViewportSize({ width: 767, height: 800 })
    await expect(page.getByText('Compact navigation')).toBeVisible()
  } finally {
    if (viewport) await page.setViewportSize(viewport)
  }
}
