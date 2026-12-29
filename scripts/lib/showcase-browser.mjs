import { checkGallery } from './gallery-check.mjs'
import { expect } from '@playwright/test'

export async function checkShowcase(page, mount, example) {
  await mount(example)
  await checkGallery(page, 'preview')
  const button = name => page.getByRole('button', { name, exact: true })
  await page.getByLabel('Variable name').fill('SITE_URL')
  await button('Add').click()
  await expect(page.getByText('SITE_URL', { exact: true })).toBeVisible()
  await button('Remove SITE_URL').click()
  await expect(page.getByText('SITE_URL', { exact: true })).toHaveCount(0)
  await button('Activate assistant').click()
  await page.getByRole('alertdialog').getByText('Confirm', { exact: true }).click()
  await expect(button('Deactivate assistant')).toBeVisible()
  await button('4 stars').click()
  await expect(page.getByText('4 out of 5')).toBeVisible()
  await button('Appointment day').click()
  await page.locator('[data-slot=calendar-day-button]').nth(11).click()
  await button('Review appointment').click()
  await expect(page.getByText('Time selected')).toBeVisible()
  await page.locator('input[type=file]').setInputFiles({ name: 'draft.txt', mimeType: 'text/plain', buffer: new Uint8Array([65]) })
  await expect(page.getByText('draft.txt')).toBeVisible()
  await button('Mark as paid').click()
  await expect(button('Paid')).toBeDisabled()
}
