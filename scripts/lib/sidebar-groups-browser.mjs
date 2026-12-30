import { expect } from '@playwright/test'

export async function checkSidebarGroups(page, mount) {
  const button = name => page.getByRole('button', { name, exact: true })
  await mount('sidebar-group')
  await button('Support').click()
  await expect(page.locator('header')).toHaveText('Support')
  await button('Research').click()
  await expect(page.locator('header')).toHaveText('Research')
  await mount('sidebar-group-collapsible')
  await button('Projects').click()
  await expect(button('Travel')).toBeHidden()
  await button('Projects').click()
  await expect(button('Travel')).toBeVisible()
  await button('Help').click()
  await expect(button('Feedback')).toBeHidden()
  await expect(button('Travel')).toBeVisible()
  await mount('sidebar-group-action')
  await button('Add project').click()
  await expect(button('Add project')).toBeDisabled()
  await expect(page.getByText('Project added')).toBeVisible()
  await expect(button('New project')).toHaveAttribute('data-active', 'true')
}
