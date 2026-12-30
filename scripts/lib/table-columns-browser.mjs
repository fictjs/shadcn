import { expect } from '@playwright/test'

export async function checkTableColumns(page, mount, example) {
  await mount(example)
  const table = page.getByRole('table', { name: 'Projects' })
  const archive = page.getByRole('table', { name: 'Archive' })
  await expect(table.locator('thead > tr > th')).toHaveCount(3)
  await expect(archive.locator('thead > tr > th')).toHaveCount(1)
  await expect(archive.getByRole('status')).toBeVisible()
  await expect(table.getByRole('rowheader')).toHaveText(['Alpha', 'Beta'])
  await expect(table.locator('tbody th.project[scope=row]')).toHaveCount(2)
  await expect(table.locator('tbody td')).toHaveCount(4)
  const filter = page.getByRole('button', { name: 'Filter' })
  await filter.click()
  await expect(table.getByRole('status')).toBeVisible()
  await expect(table.locator('tbody[data-empty] tr td')).toHaveAttribute('colspan', '4')
  await filter.click()
  await expect(table.getByRole('status')).toHaveCount(0)
  await expect(table.getByRole('rowheader')).toHaveCount(2)
  await expect(page.locator('[isrowheader], [renderemptystate]')).toHaveCount(0)
}
