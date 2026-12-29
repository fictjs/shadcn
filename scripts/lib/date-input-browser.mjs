import { expect } from '@playwright/test'

export async function checkDateInput(page, mount, example) {
  await mount(example)
  const input = page.getByRole('textbox')
  await input.fill('2024-02-31')
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  await input.fill('In 2 days')
  await expect(page.locator('output')).toHaveText('2/29/2024')
  await page.getByRole('button', { name: 'Select date' }).click()
  await expect(page.locator('[data-date="2024-02-29"]')).toHaveAttribute('aria-selected', 'true')
  await page.locator('[data-date="2024-02-12"]').click()
  await expect(input).toHaveValue('February 12, 2024')
  await expect(page.locator('output')).toHaveText('2/12/2024')
  await expect(page.getByRole('grid')).toHaveCount(0)
  await input.fill('not a date')
  await expect(page.locator('output')).toHaveText('Invalid date')
}
