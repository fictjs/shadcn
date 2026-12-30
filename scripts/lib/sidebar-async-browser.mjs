import { expect } from '@playwright/test'

export async function checkSidebarAsync(page, mount) {
  await mount('sidebar-rsc')
  await expect(page.locator('[data-sidebar=menu-skeleton]')).toHaveCount(5)
  await expect(page.getByRole('button', { name: 'Sales & Marketing' })).toBeVisible()
  await expect(page.locator('[data-sidebar=menu-skeleton]')).toHaveCount(0)
  await page.getByRole('button', { name: 'Sales & Marketing' }).click()
  await expect(page.locator('header')).toHaveText('Sales & Marketing')
}
