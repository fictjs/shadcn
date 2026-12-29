import { expect } from '@playwright/test'

export async function checkMenuVariants(page, mount) {
  await mount('dropdown-menu-icons')
  await page.getByRole('button', { name: 'Open' }).click()
  const logout = page.getByRole('menuitem', { name: 'Log out' })
  await expect(logout).toHaveAttribute('data-variant', 'destructive')
  const color = menuitem => menuitem.evaluate(node => globalThis.getComputedStyle(node).color)
  expect(await color(logout)).not.toBe(await color(page.getByRole('menuitem', { name: 'Billing' })))
  await page.keyboard.press('Escape')
  await mount('context-menu-destructive')
  await page.getByText('Right click here').click({ button: 'right' })
  await expect(page.getByRole('menuitem', { name: 'Delete' })).toHaveAttribute('data-variant', 'destructive')
}
