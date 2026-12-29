import { expect } from '@playwright/test'

export async function checkProjectForm(page, mount) {
  await mount('card-with-form')
  const field = page.getByLabel('Name')
  await field.fill('Inbox')
  await page.locator('[data-slot=select-trigger]').click()
  await page.getByRole('option', { name: 'Vite' }).click()
  await page.getByRole('button', { name: 'Create' }).click()
  await expect(page.locator('output')).toHaveText('Inbox · Vite')
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(field).toHaveValue('')
  await expect(page.locator('[data-slot=select-trigger]')).toHaveText('Fict Kit')
  await expect(page.locator('output')).toHaveText('')
}
