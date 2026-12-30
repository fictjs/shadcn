import { expect } from '@playwright/test'

export async function checkGalleryToast(page, mount) {
  await mount('toast-example')
  await page.getByRole('button', { name: 'Show Toast' }).last().click()
  await expect(page.getByText('You can undo this action.')).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByText('Event creation undone.')).toBeVisible()
  await page.getByRole('button', { name: 'Create Event' }).click()
  await expect(page.getByText('Creating event…')).toBeVisible()
  await expect(page.getByText('Event created.', { exact: true })).toBeVisible()
  await mount('sonner-example')
  await expect(page.getByText('Event creation undone.')).toHaveCount(0)
  await page.getByRole('button', { name: 'Show Toast' }).last().press('Enter')
  await expect(page.getByText('Monday, January 3rd at 6:00pm')).toBeVisible()
}
