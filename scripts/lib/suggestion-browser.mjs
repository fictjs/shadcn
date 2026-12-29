import { expect } from '@playwright/test'

export async function checkSuggestion(page, mount) {
  await mount('suggestion-demo')
  await page.getByRole('button', { name: 'Collect a date' }).click()
  await expect(page.getByText('Use DatePicker with a visible label.')).toBeVisible()
  const prompt = page.getByLabel('Prompt', { exact: true })
  await prompt.fill('Custom prompt')
  await prompt.press('Enter')
  await expect(page.getByText('Custom prompt')).toBeVisible()
  await expect(page.getByText(/Choose one of the sample/)).toBeVisible()
  await expect(prompt).toHaveValue('')
}
