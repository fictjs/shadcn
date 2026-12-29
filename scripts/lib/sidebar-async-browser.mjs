import { expect } from '@playwright/test'

export async function checkSidebarAsync(page, mount) {
  await mount('sidebar-rsc')
  await expect(page.locator('[data-sidebar=menu-skeleton]')).toHaveCount(3)
  await expect(page.getByRole('button', { name: 'Marketing' })).toBeVisible()
  await expect(page.locator('[data-sidebar=menu-skeleton]')).toHaveCount(0)
  await page.getByRole('button', { name: 'Marketing' }).click()
  await expect(page.locator('header')).toHaveText('Marketing')
}
