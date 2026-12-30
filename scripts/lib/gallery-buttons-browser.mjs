import { expect } from '@playwright/test'

export async function checkGalleryButtons(page, mount) {
  await mount('button-demo')
  const submit = page.getByRole('button', { name: 'Submit' }).locator('svg')
  await expect(submit).toHaveAttribute('stroke', 'currentColor')
  await expect(submit).toHaveAttribute('fill', 'none')
  await expect(submit).toHaveAttribute('width', '16')

  await mount('button-group-orientation')
  const stack = page.getByRole('group', { name: 'Media controls' }).getByRole('button')
  await expect(stack.first()).toHaveCSS('border-bottom-left-radius', '0px')
  await expect(stack.last()).toHaveCSS('border-top-right-radius', '0px')
  await expect(stack.last()).toHaveCSS('border-top-width', '0px')
  await expect(stack.last()).not.toHaveCSS('border-bottom-left-radius', '0px')

  await mount('button-group-rtl')
  const pair = page.locator('[data-slot=button-group]').nth(1).getByRole('button')
  await expect(pair.first()).toHaveCSS('direction', 'rtl')
  await expect(pair.first()).toHaveCSS('border-top-left-radius', '0px')
  await expect(pair.first()).not.toHaveCSS('border-top-right-radius', '0px')
  await expect(pair.last()).toHaveCSS('border-right-width', '0px')
  await page.getByLabel('Preview language').selectOption('en')
  await expect(pair.first()).toHaveCSS('direction', 'ltr')
  await expect(pair.first()).toHaveCSS('border-top-right-radius', '0px')
  await expect(pair.first()).not.toHaveCSS('border-top-left-radius', '0px')
  await expect(pair.last()).toHaveCSS('border-left-width', '0px')

  await mount('button-group-example')
  const voice = page.getByRole('button', { name: 'Voice mode' })
  const input = page.getByRole('textbox', { name: 'Message draft' })
  await input.scrollIntoViewIfNeeded()
  // Scroll events dismiss the tooltip. Flush the positioning scroll before tabbing.
  await input.evaluate(() => new Promise(resolve => globalThis.requestAnimationFrame(() => resolve())))
  await input.focus()
  await input.press('Tab')
  await expect(voice).toBeFocused()
  await expect(page.getByRole('tooltip')).toHaveText('Voice Mode')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('tooltip')).toHaveCount(0)
  await mount('toggle-group-example')
  await page.getByLabel('Medium', { exact: true }).click()
  await expect(page.getByText('font-medium', { exact: true })).toBeVisible()
}
