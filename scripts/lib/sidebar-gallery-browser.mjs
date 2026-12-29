import { expect } from '@playwright/test'

export async function checkSidebarGallery(page, mount) {
  const button = name => page.getByRole('button', { name, exact: true })
  await mount('sidebar-example')
  await page.getByPlaceholder('Search the docs…').fill('mode')
  await expect(button('Colors')).toBeHidden()
  await button('Dark mode').click()
  await expect(page.locator('h2')).toHaveText('Dark mode')
  await mount('sidebar-floating-example')
  await page.getByRole('textbox', { name: 'Email' }).fill('reader@example.com')
  await button('Subscribe').click()
  await expect(page.getByRole('status')).toHaveText('Preview complete')
  await mount('sidebar-icon-example')
  await page.locator('[data-slot=sidebar-trigger]').click()
  await expect(page.locator('[data-slot=sidebar]')).toHaveAttribute('data-collapsible', 'icon')
  await mount('sidebar-inset-example')
  await expect(button('Appearance')).toBeHidden()
  await button('Toggle Settings').click()
  await button('Appearance').click()
  await expect(page.locator('header')).toHaveText('Appearance')
}
