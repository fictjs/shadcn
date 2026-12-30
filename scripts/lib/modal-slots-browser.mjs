import { expect } from '@playwright/test'

export async function checkModalSlots(page, mount, example) {
  await mount(example)
  const host = page.locator('#host')
  const trigger = page.getByRole('button', { name: 'Review changes' })
  await expect(trigger).toHaveAttribute('data-slot', 'alert-dialog-trigger')
  await trigger.click()
  const dialog = page.getByRole('alertdialog', { name: 'Apply changes?' })
  await expect(dialog).toHaveAttribute('data-size', 'sm')
  await expect(host).toHaveText('alert-dialog-content')
  await expect(page.locator('#clipped [data-slot="alert-dialog-content"]')).toHaveCount(0)
  for (const name of ['overlay', 'content', 'header', 'media', 'title', 'description', 'footer', 'action', 'cancel']) {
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
  await expect(host).toHaveText('closed')

  const open = page.getByRole('button', { name: 'Open in owner' })
  await open.click()
  await expect(page.locator('#dialog-owner [data-slot="dialog-content"]')).toHaveCount(1)
  await expect(page.locator('[data-slot="dialog-close"] [data-icon-name="XIcon"]')).toBeVisible()
  await expect(host).toHaveText('dialog-content')
  const nested = page.getByRole('button', { name: 'Open child' })
  await nested.click()
  await expect(page.getByRole('dialog', { name: 'Child' })).toBeVisible()
  await expect(page.locator('[data-slot="dialog-content"]')).toHaveCount(2)
  await expect(page.locator('#dialog-owner [data-slot="dialog-content"]')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(nested).toBeFocused()
  await expect(host).toHaveText('dialog-content')
  await page.keyboard.press('Escape')
  await expect(open).toBeFocused()
  await expect(host).toHaveText('closed')
  await page.getByRole('button', { name: 'Show panel' }).click()
  await expect(page.locator('#clipped [data-slot="sheet-content"]')).toBeVisible()
  await expect(page.locator('[data-slot="sheet-close"] [data-icon-name="XIcon"]')).toBeVisible()
  await page.getByRole('button', { name: 'Read open ref' }).click()
  await expect(host).toHaveText('sheet-content')
  await page.locator('[data-slot="sheet-close"]').click()
  await expect(page.locator('[data-slot="sheet-overlay"]')).toHaveCount(0)
  await page.getByRole('button', { name: 'Read panel ref' }).click()
  await expect(host).toHaveText('closed')

  for (const [kind, element, slot] of [
    ['dialog', 'section[data-owner=editor]', 'dialog'],
    ['sheet', 'aside[data-owner=panel]', 'sheet'],
    ['alert', 'section[data-owner=confirm]', 'alert-dialog'],
  ]) {
    const opener = page.getByRole('button', { name: 'Custom ' + kind })
    await opener.press('Enter')
    const content = page.locator(element)
    await expect(content).toHaveAttribute('role', kind === 'alert' ? 'alertdialog' : 'dialog')
    await expect(content).toHaveAttribute('data-slot', slot + '-content')
    await expect(host).toHaveText(slot + '-content')
    const close = content.getByRole('button', { name: kind === 'alert' ? 'Stay' : 'Close' })
    if (kind === 'alert') {
      await expect(close).toBeFocused()
      await page.mouse.click(1, 1)
      await expect(content).toBeVisible()
      await expect(close).toBeFocused()
    }
    await close.press('Space')
    await expect(content).toHaveCount(0)
    await expect(opener).toBeFocused()
    await expect(host).toHaveText('closed')
  }

  const choose = page.getByRole('button', { name: 'Choose focus' })
  await choose.click()
  await expect(page.getByRole('textbox', { name: 'Project name' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(choose).toBeFocused()
}
