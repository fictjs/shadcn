import { expect } from '@playwright/test'

export async function checkMarkerSamples(page, mount) {
  await mount('marker-link-button')
  await expect(page.getByRole('link')).toHaveAttribute('data-slot', 'marker')
  await page.getByRole('button', { name: 'Revert this change' }).click()
  await expect(page.getByRole('button', { name: 'Restore this change' })).toBeVisible()
  await mount('marker-shimmer')
  await expect(page.getByRole('status')).toHaveCount(2)
  await expect(page.locator('[data-slot=marker-content].shimmer')).toHaveCount(2)
}
