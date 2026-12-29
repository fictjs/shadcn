import { expect } from '@playwright/test'

export async function checkInputGroup(page, mount, example) {
  await mount(example)
  await page.getByText('USD').click()
  await expect(page.getByLabel('Amount')).toBeFocused()
  await page.getByText('Title', { exact: true }).click()
  await expect(page.getByLabel('Prompt')).toBeFocused()
  await expect(page.locator('#prompt')).toHaveCSS('flex-direction', 'column')
  await page.getByText('Attach').click()
  await expect(page.getByRole('button', { name: 'Attach' })).toBeFocused()
  await page.getByText('Amount due').click()
  await expect(page.getByLabel('Amount')).not.toBeFocused()
  const input = page.getByLabel('Filter deployments')
  await input.fill('Design')
  await expect(page.getByText('Design library')).toBeVisible()
  await page.getByRole('button', { name: 'Running' }).click()
  await expect(page.getByText('No matches')).toBeVisible()
  await input.press('Escape')
  await expect(input).toHaveValue('')
  await expect(page.getByText('2 of 3 projects')).toBeVisible()
}
