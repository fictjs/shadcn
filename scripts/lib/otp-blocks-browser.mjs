import { expect } from '@playwright/test'

export async function checkOtpBlocks(page, mount, example) {
  await mount(example)
  const input = page.getByRole('textbox')
  await page.getByText('Enter your 6-digit code').click()
  await expect(input.first()).toBeFocused()
  await page.keyboard.type('a12')
  await page.getByRole('button', { name: 'Verify' }).click()
  await expect(input.nth(2)).toBeFocused()
  await page.keyboard.type('3456')
  await page.getByRole('button', { name: 'Verify' }).click()
  await expect(page.locator('output')).toHaveText('123456')
  await expect(page.locator('p[role=status]')).toHaveText('Code verified.')
  await page.getByRole('button', { name: 'Resend code' }).click()
  await expect(page.locator('output')).toHaveText('sent')
  await expect(input.first()).toHaveValue('')
  await expect(input.last()).toHaveValue('')
  await expect(page.locator('p[role=status]')).toHaveText('New code sent.')
}
