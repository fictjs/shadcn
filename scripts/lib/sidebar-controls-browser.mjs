import { expect } from '@playwright/test'

export async function checkSidebarControls(page, mount) {
  await mount('sidebar-controlled')
  await page.getByRole('button', { name: 'Hide navigation' }).click()
  await expect(page.locator('[data-slot=sidebar]')).toHaveAttribute('data-state', 'collapsed')
  await page.locator('[data-slot=sidebar-trigger]').click()
  await expect(page.getByRole('button', { name: 'Hide navigation' })).toBeVisible()
  await mount('sidebar-header')
  const switcher = page.getByRole('button', { name: 'Change workspace' })
  await switcher.click()
  await page.getByRole('menuitemradio', { name: 'Design Lab' }).click()
  await expect(switcher).toContainText('Design Lab')
  await mount('sidebar-footer')
  await page.getByRole('button', { name: 'Account menu' }).click()
  await page.getByRole('menuitem', { name: 'Billing' }).click()
  await expect(page.locator('header')).toContainText('Billing')
}
