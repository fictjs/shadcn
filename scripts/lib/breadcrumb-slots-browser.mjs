import { expect } from '@playwright/test'

export async function checkBreadcrumbSlots(page, mount) {
  await mount('breadcrumb-example')
  const slotted = page.locator('[data-slot=example]').filter({ hasText: 'With Link' })
  await expect(slotted.locator('a')).toHaveCount(2)
  await expect(slotted.locator('a a')).toHaveCount(0)
  const home = slotted.getByRole('link', { name: 'Home' })
  await expect(home).toHaveAttribute('data-slot', 'breadcrumb-link')
  await expect(home).toHaveAttribute('href', '#')
  await expect(slotted.locator('ol > :not(li)')).toHaveCount(0)
  await expect(slotted.getByRole('link', { name: 'Breadcrumb' })).toHaveAttribute('aria-current', 'page')
  await expect(slotted.getByRole('link', { name: 'Breadcrumb' })).toHaveAttribute('aria-disabled', 'true')
}
