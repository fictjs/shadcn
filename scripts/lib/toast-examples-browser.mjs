import { expect } from '@playwright/test'

export async function checkToastExamples(page, mount) {
  await mount('toast-promise')
  await page.getByRole('button', { name: 'Upload files' }).click()
  await expect(page.getByText('Uploading files…')).toBeVisible()
  await expect(page.getByText('3 files uploaded')).toBeVisible()
  await mount('toast-with-action')
  await expect(page.getByText('3 files uploaded')).toHaveCount(0)
  await page.getByRole('button', { name: 'Archive project' }).click()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByText('Project restored')).toBeVisible()
  await mount('toast-destructive')
  await page.getByRole('button', { name: 'Show error' }).click()
  await expect(page.locator('[data-type=error]')).toContainText('Upload failed')
}
