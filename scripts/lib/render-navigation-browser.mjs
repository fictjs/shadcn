import { expect } from '@playwright/test'

export async function checkRenderNavigation(page, mount, example) {
  await mount(example)
  const options = page.getByRole('button', { name: 'Options', exact: true })
  await expect(options).toHaveAttribute('data-variant', 'outline')
  await options.press('Enter')
  const overview = page.getByRole('menuitem', { name: 'Overview' })
  await expect(overview).toHaveAttribute('href', '#overview')
  await expect(overview).toHaveClass(/cn-dropdown-menu-item/)
  await expect(page.locator('button button, [render], [aschild]')).toHaveCount(0)
  await page.getByRole('menuitem', { name: 'Help' }).click()
  await expect(overview).toBeVisible()
  await overview.press('Enter')
  await expect(page.locator('output')).toHaveText('clickselect')
  await expect(page.getByRole('menu')).toHaveCount(0)
  await expect(options).toBeFocused()
}
