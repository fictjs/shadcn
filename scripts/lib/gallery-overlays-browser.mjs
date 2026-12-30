import { expect } from '@playwright/test'

export async function checkGalleryOverlays(page, mount) {
  await mount('dialog-example')
  const chat = page.getByRole('button', { name: 'Chat Settings' })
  await chat.click()
  const settings = page.getByRole('dialog', { name: 'Chat Settings' })
  await settings.getByRole('tab', { name: 'Security' }).click()
  const twoFactor = settings.getByRole('switch').last()
  await twoFactor.press('Space')
  await expect(twoFactor).toBeChecked()
  await page.keyboard.press('Escape')
  await expect(chat).toBeFocused()

  await mount('command-example')
  await page.getByRole('button', { name: 'Open Menu' }).first().click()
  const menu = page.getByRole('dialog')
  await menu.getByPlaceholder('Type a command or search...').fill('calc')
  await expect(menu.getByRole('option')).toHaveText('Calculator')
  await page.keyboard.press('Escape')
  await expect(menu).toHaveCount(0)

  await mount('popover-example')
  await page.getByRole('button', { name: 'Open Dialog' }).click()
  const dialog = page.getByRole('dialog', { name: 'Popover Example' })
  const opener = dialog.getByRole('button', { name: 'Open Popover' })
  await opener.click()
  await expect(page.getByText('Popover in Dialog', { exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeVisible()
  await expect(opener).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
}
