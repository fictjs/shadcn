import { expect } from '@playwright/test'

export async function checkRenderOverlays(page, mount, example) {
  await mount(example)
  const button = name => page.getByRole('button', { name, exact: true })
  for (const [kind, closing] of [
    ['dialog', 'Done 1'], ['alert', 'Cancel'], ['sheet', 'Dismiss sheet'],
    ['drawer', 'Dismiss drawer'], ['popover', 'Dismiss popover'],
  ]) {
    const trigger = button('Open ' + kind)
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await trigger.press('Enter')
    await expect(button(closing)).toBeVisible()
    await expect(page.locator('button button, [render], [nativebutton]')).toHaveCount(0)
    await button(closing).click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(trigger).toBeFocused()
  }
  const locked = button('Locked')
  await expect(locked).toHaveAttribute('aria-disabled', 'true')
  await expect(locked).toHaveAttribute('tabindex', '-1')
  await locked.evaluate(node => node.click())
  await expect(locked).toHaveAttribute('aria-expanded', 'false')
  await button('Open popover').press('Space')
  await expect(button('Dismiss popover')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(button('Open popover')).toBeFocused()
  await button('About').focus()
  await expect(page.locator('[data-slot=tooltip-content]')).toContainText('Additional details')
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-slot=tooltip-content]')).toHaveCount(0)
}
