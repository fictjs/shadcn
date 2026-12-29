import { expect } from '@playwright/test'

export async function checkCheckpoint(page, mount) {
  await mount('checkpoint-demo')
  const restore = page.getByRole('button', { name: 'Restore' })
  await expect(page.locator('[data-slot=message]')).toHaveCount(4)
  await restore.click()
  await expect(page.locator('[data-slot=message]')).toHaveCount(2)
  await expect(restore).toBeDisabled()
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByText('Added Lagoon to the style guide.')).toBeVisible()
  await expect(restore).toBeEnabled()
}
