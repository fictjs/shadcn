import { expect } from '@playwright/test'

export async function checkGalleryChart(page, mount) {
  await mount('chart-example')
  const plots = page.locator('[data-chart-type]')
  await expect(plots).toHaveCount(6)
  for (const [index, label] of ['Desktop186', 'Mobile80', 'Mobile80', 'Visitors275', 'Visitors1,260', 'Mobile80'].entries()) {
    const plot = plots.nth(index)
    const first = plot.locator('[data-chart-point]').first()
    await first.focus()
    await expect(page.getByRole('tooltip')).toContainText(label)
    await first.press('Escape')
    await expect(page.getByRole('tooltip')).toHaveCount(0)
  }
}
