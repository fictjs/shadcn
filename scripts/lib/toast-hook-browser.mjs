import { expect } from '@playwright/test'

export async function checkToastHook(page, mount) {
  await mount('use-toast-demo')
  const dismiss = page.getByRole('button', { name: 'Dismiss all' })
  await expect(dismiss).toBeDisabled()
  await page.getByRole('button', { name: 'Save draft' }).click()
  await expect(page.locator('[data-slot=toast]')).toContainText('Changes saved')
  await expect(page.locator('output')).toHaveText('1 active')
  await dismiss.click()
  await expect(page.locator('[data-slot=toast]')).toHaveCount(0)
  await expect(dismiss).toBeDisabled()
}
