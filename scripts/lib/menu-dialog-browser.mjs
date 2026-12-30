import { expect } from '@playwright/test'

export async function checkMenuDialog(page, mount) {
  await mount('dropdown-menu-dialog')
  const trigger = page.getByRole('button', { name: 'File actions' })
  await expect(trigger.locator('svg[data-icon-library]')).toBeVisible()
  const dialog = page.getByRole('dialog')
  await trigger.click()
  await page.getByRole('menuitem', { name: 'New file' }).click()
  const input = dialog.getByLabel('File name')
  await expect(input).toBeFocused()
  await input.fill('Brief.md')
  await input.press('Enter')
  await expect(dialog).toBeHidden()
  await expect(page.getByText('Brief.md')).toBeVisible()
  await expect(trigger).toBeFocused()
  await trigger.press('Enter')
  await page.getByRole('menuitem', { name: 'Share' }).press('Enter')
  await expect(dialog).toHaveAccessibleName('Share file')
  await expect(dialog.getByLabel('Email')).toHaveValue('')
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
}
