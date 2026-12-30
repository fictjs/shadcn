import { expect } from '@playwright/test'

export async function checkFormHooks(page, mount) {
  await mount('use-form-demo')
  await page.getByLabel('Display name').fill('Rosa')
  await expect(page.locator('output')).toHaveText('Profile: Alex')
  await page.getByText('Save changes').click()
  await expect(page.locator('output')).toHaveText('Profile: Rosa')
  await mount('use-form-action-demo')
  const add = page.getByRole('button', { name: 'Add points' })
  await add.click()
  await expect(page.locator('output')).toHaveText('Total: 3')
  await page.getByLabel('Story points').fill('5')
  await add.click()
  await expect(page.locator('output')).toHaveText('Total: 8')
  await page.getByText('Reset').click()
  await expect(page.locator('output')).toHaveText('Total: 0')
  await expect(page.getByLabel('Story points')).toHaveValue('3')
}
