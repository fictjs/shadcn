import { expect } from '@playwright/test'

export async function checkFormController(page, mount) {
  await mount('form-controlled')
  const input = page.getByRole('textbox', { name: 'Handle' })
  const save = page.getByRole('button', { name: 'Save' })
  await expect(input).toHaveAttribute('name', 'handle')
  await save.click()
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  await expect(input).toHaveAccessibleDescription('Public profile name Use at least three characters')
  await input.fill('ada')
  await expect(input).toHaveAccessibleDescription('Public profile name')
  await save.click()
  await expect(page.locator('output')).toHaveText('ada')
}
