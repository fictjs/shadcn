import { expect } from '@playwright/test'

export async function checkConfirmDelete(page, mount, example) {
  await mount(example)
  const trigger = page.getByRole('button', { name: 'Delete project', exact: true })
  await expect(trigger).toHaveCount(1)
  await expect(trigger).toHaveAttribute('data-variant', 'destructive')
  const dialog = page.getByRole('alertdialog', { name: 'Are you absolutely sure?' })
  const cancel = dialog.getByRole('button', { name: 'Cancel' })
  await trigger.press('Enter')
  await expect(cancel).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await trigger.press('Space')
  await expect(cancel).toBeFocused()
  await cancel.click()
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
}
