import { expect } from '@playwright/test'

export async function checkOverlayDirection(page, mount, example) {
  await mount(example)
  const button = name => page.getByRole('button', { name, exact: true })
  const panel = name => page.locator('[data-slot="' + name + '-content"]')
  async function dismiss(name) {
    await page.keyboard.press('Escape')
    await expect(button(name)).toBeFocused()
  }
  for (const [name, slot] of [['Write', 'dialog'], ['Files', 'sheet'], ['Check', 'alert-dialog']]) {
    await button(name).click()
    await expect(panel(slot)).toHaveCSS('direction', 'rtl')
    if (name === 'Write') {
      await button('Tools').click()
      await expect(panel('popover')).toHaveAttribute('data-side', 'right')
      await expect(panel('popover')).toHaveCSS('direction', 'rtl')
      await dismiss('Tools')
    }
    await dismiss(name)
  }
  await button('Override').click()
  await expect(panel('popover')).toHaveAttribute('data-side', 'left')
  await expect(panel('popover')).toHaveCSS('direction', 'ltr')
  await dismiss('Override')
  await button('Hint').focus()
  await expect(panel('tooltip')).toHaveAttribute('data-side', 'right')
  await expect(panel('tooltip')).toHaveCSS('direction', 'rtl')
  await page.keyboard.press('Escape')
  await button('Profile').hover()
  await expect(panel('hover-card')).toHaveAttribute('data-side', 'left')
  await expect(panel('hover-card')).toHaveCSS('direction', 'rtl')
  await page.mouse.move(0, 0)
  await expect(panel('hover-card')).toBeHidden()
}
