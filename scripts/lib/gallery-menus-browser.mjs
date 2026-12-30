import { expect } from '@playwright/test'

export async function checkGalleryMenus(page, mount) {
  await mount('dropdown-menu-example')
  const trigger = page.getByRole('button', { name: 'Checkboxes', exact: true })
  await trigger.press('Enter')
  const status = page.getByRole('menuitemcheckbox', { name: 'Status Bar' })
  await expect(status).toHaveAttribute('aria-checked', 'true')
  await expect(page.getByRole('menuitemcheckbox', { name: 'Activity Bar' })).toBeDisabled()
  await status.press('Enter')
  await expect(status).toHaveCount(0)
  await trigger.press('Enter')
  await expect(status).toHaveAttribute('aria-checked', 'false')
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  for (const name of [/shadcn@example.com/, 'Account menu']) {
    const avatar = page.getByRole('button', { name })
    await avatar.press('Enter')
    await expect(page.getByRole('menuitem', { name: 'Billing' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(avatar).toBeFocused()
  }
}
