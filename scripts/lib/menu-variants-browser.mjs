import { expect } from '@playwright/test'

export async function checkMenuVariants(page, mount) {
  await mount('dropdown-menu-icons')
  await page.getByRole('button', { name: 'Open' }).click()
  const logout = page.getByRole('menuitem', { name: 'Log out' })
  await expect(logout).toHaveAttribute('data-variant', 'destructive')
  const color = menuitem => menuitem.evaluate(node => globalThis.getComputedStyle(node).color)
  expect(await color(logout)).not.toBe(await color(page.getByRole('menuitem', { name: 'Billing' })))
  await page.keyboard.press('Escape')
  await mount('dropdown-menu-complex')
  const complex = page.getByRole('button', { name: 'Complex Menu' })
  const openPreferences = async () => {
    await complex.press('Enter')
    await page.getByRole('menuitem', { name: 'Settings' }).press('ArrowRight')
    await page.getByRole('menuitem', { name: 'Notifications' }).press('ArrowRight')
  }
  await openPreferences()
  const email = page.getByRole('menuitemcheckbox', { name: 'Email Notifications' })
  await expect(email).toHaveAttribute('aria-checked', 'true')
  await email.press('Enter')
  await expect(complex).toBeFocused()
  await openPreferences()
  await expect(email).toHaveAttribute('aria-checked', 'false')
  await expect(page.getByRole('menuitemcheckbox', { name: 'Push Notifications' })).toHaveAttribute('aria-checked', 'true')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await mount('context-menu-destructive')
  await page.getByText('Right click here').click({ button: 'right' })
  await expect(page.getByRole('menuitem', { name: 'Delete' })).toHaveAttribute('data-variant', 'destructive')
}
