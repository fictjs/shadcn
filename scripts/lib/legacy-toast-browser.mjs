import { expect } from '@playwright/test'

export async function checkLegacyToast(page, mount, example) {
  await mount(example)
  const button = name => page.getByRole('button', { name, exact: true })
  await button('Show').click()
  await expect(page.locator('output')).toHaveText('1')
  await expect(page.locator('[data-slot=toast]')).toContainText('Before')
  await button('Edit').click()
  await expect(page.getByRole('alert')).toContainText('After')
  await expect(page.locator('output')).toHaveText('1')
  await button('Clear').click()
  await expect(page.locator('output')).toHaveText('0')
  await expect(page.locator('[data-slot=toast]')).toHaveCount(0)
  await button('Remove file').click()
  await button('Restore file').click()
  await expect(page.getByText('File restored')).toBeVisible()
  await expect(page.locator('output')).toHaveText('0')
  await expect(page.locator('[data-slot=toast]')).toHaveCount(0)
}
