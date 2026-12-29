import { expect } from '@playwright/test'

export async function checkUploadList(page, mount) {
  await mount('file-upload-list')
  const rows = page.getByRole('progressbar')
  await expect(rows).toHaveCount(3)
  await expect(rows.first()).toHaveAttribute('aria-valuenow', '45')
  for (const name of ['Report.pdf', 'Expenses.csv', 'Presentation.pptx']) {
    await page.getByRole('button', { name: 'Remove ' + name }).click()
  }
  await expect(rows).toHaveCount(0)
  await page.getByRole('button', { name: 'Restore example files' }).click()
  await expect(rows).toHaveCount(3)
}
