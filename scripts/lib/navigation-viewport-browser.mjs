import { expect } from '@playwright/test'

export async function checkNavigationViewport(page, mount) {
  await mount('navigation-menu-example')
  const menu = page.locator('[data-slot=navigation-menu][data-viewport=true]')
  const trigger = menu.getByRole('button', { name: 'Getting started' })
  await trigger.press('Enter')
  const panel = menu.locator('[data-slot=navigation-menu-viewport]')
  await expect(panel.getByText('Introduction')).toBeVisible()
  await expect(panel.getByRole('link').first()).toHaveAttribute('href', '/docs')
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  const inline = page.locator('[data-slot=navigation-menu][data-viewport=false]')
  await inline.getByRole('button', { name: 'List', exact: true }).press('Enter')
  await expect(inline.getByText('Browse all components in the library.')).toBeVisible()
  await expect(inline.locator('[data-slot=navigation-menu-positioner]')).toHaveCount(0)
}
