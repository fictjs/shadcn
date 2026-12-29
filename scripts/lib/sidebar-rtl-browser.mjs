import { expect } from '@playwright/test'

export async function checkSidebarRtl(page, mount) {
  await mount('sidebar-rtl')
  const lang = page.getByLabel('Preview language')
  const sidebar = page.locator('[data-slot=sidebar]')
  await expect(sidebar).toHaveAttribute('data-side', 'right')
  await page.getByRole('button', { name: 'البريد' }).click()
  await expect(page.locator('header')).toHaveText('البريد')
  await lang.selectOption('he')
  await expect(page.locator('header')).toHaveText('דואר נכנס')
  await lang.selectOption('en')
  await expect(sidebar).toHaveAttribute('dir', 'ltr')
  await expect(sidebar).toHaveAttribute('data-side', 'left')
  await expect(page.locator('header')).toHaveText('Inbox')
  await page.getByRole('button', { name: 'Account' }).click()
  await page.getByRole('menuitem', { name: 'Profile' }).click()
  await expect(page.locator('header')).toHaveText('Profile')
}
