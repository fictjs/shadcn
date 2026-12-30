import { expect } from '@playwright/test'

export async function checkModalSlots(page, mount, example) {
  await mount(example)
  const trigger = page.getByRole('button', { name: 'Review changes' })
  await trigger.click()
  const dialog = page.getByRole('alertdialog', { name: 'Apply changes?' })
  await expect(dialog).toHaveAttribute('data-size', 'sm')
  for (const name of ['trigger', 'overlay', 'content', 'header', 'media', 'title', 'description', 'footer', 'action', 'cancel']) {
    await expect(page.locator('[data-slot="alert-dialog-' + name + '"]'), name).toBeVisible()
  }
  const cancel = dialog.getByRole('button', { name: 'Keep editing' })
  await expect(cancel).toBeFocused()
  await expect(cancel).toHaveAttribute('data-variant', 'ghost')
  await expect(cancel).toHaveCSS('height', '32px')
  const action = dialog.getByRole('button', { name: 'Confirm' })
  await expect(action).toHaveAttribute('data-variant', 'secondary')
  await expect(action).toHaveCSS('height', '40px')
  await action.press('Enter')
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
}
