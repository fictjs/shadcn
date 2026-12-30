import { expect } from '@playwright/test'

export async function checkBooleanSelection(page, mount, example) {
  await mount(example)
  const choice = page.getByRole('checkbox', { name: 'Select' })
  const sync = page.getByRole('switch', { name: 'Sync' })
  const pin = page.getByRole('button', { name: 'Pin' })
  await expect(choice).toHaveAttribute('aria-checked', 'mixed')
  await expect(choice).toHaveAttribute('aria-invalid', 'true')
  await choice.press('Space')
  await expect(choice).toBeChecked()
  await expect(choice).not.toHaveAttribute('aria-invalid', 'true')
  await expect(sync).toBeChecked()
  await expect(pin).toHaveAttribute('aria-pressed', 'true')
  await sync.click()
  await expect(choice).not.toBeChecked()
  await expect(pin).toHaveAttribute('aria-pressed', 'false')
  await pin.press('Enter')
  await expect(page.locator('output').first()).toHaveText('true')
  await expect(sync).toBeChecked()
  for (const name of ['Locked', 'Fixed', 'Always']) {
    const locked = page.getByRole(name === 'Locked' ? 'checkbox' : name === 'Fixed' ? 'switch' : 'button', { name })
    await expect(locked).toBeDisabled()
    await expect(locked).toHaveAttribute(name === 'Always' ? 'aria-pressed' : 'aria-checked', 'true')
  }
  await page.getByRole('checkbox', { name: 'Legacy' }).dispatchEvent('change')
  await expect(page.locator('output').last()).toHaveText('BUTTON')
  await expect(page.locator('[isdisabled], [isinvalid], [isselected], [isindeterminate], [defaultselected]')).toHaveCount(0)
}
