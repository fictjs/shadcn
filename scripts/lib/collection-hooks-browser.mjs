import { expect } from '@playwright/test'

export async function checkCollectionHooks(page, mount) {
  await mount('use-sortable-demo')
  const draft = page.getByRole('button', { name: 'Draft' })
  await draft.press('Space')
  await draft.press('End')
  await draft.press('Enter')
  await expect(page.getByRole('listitem')).toHaveText(['Review', 'Publish', 'Draft'])
  await expect(page.locator('output')).toContainText('3 of 3')
  await mount('use-table-demo')
  const next = page.getByRole('button', { name: 'Next' })
  const previous = page.getByRole('button', { name: 'Previous' })
  await expect(previous).toBeDisabled()
  await next.click()
  await expect(page.getByRole('cell')).toHaveText(['Lin', 'Viewer'])
  await expect(next).toBeDisabled()
  await previous.click()
  await expect(page.locator('output')).toHaveText('Page 1')
}
