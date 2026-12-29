import { expect } from '@playwright/test'

export async function checkFormHook(page, mount, example) {
  await mount(example)
  const input = page.getByLabel('Email')
  const output = page.locator('output')
  const submit = page.getByRole('button', { name: 'Save' })
  await submit.click()
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  await expect(page.getByRole('alert')).toHaveText('Please enter a valid address')
  await input.fill('taken@example.org')
  await expect(page.getByRole('alert')).toBeHidden()
  await submit.click()
  await expect(output).toHaveText('Already in use')
  await input.fill('ok@example.org')
  await input.press('Enter')
  await expect(output).toHaveText('ok@example.org')
  await page.getByRole('button', { name: 'Reset' }).click()
  await expect(input).toHaveValue('')
  await expect(output).toHaveText('')
}
