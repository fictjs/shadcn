import { Buffer } from 'node:buffer'
import { expect } from '@playwright/test'

export async function checkSuggestion(page, mount) {
  await mount('suggestion-demo')
  const picker = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Attach files' }).click()
  await (await picker).setFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('form') })
  await expect(page.getByText('notes.txt')).toBeVisible()
  await page.getByRole('button', { name: 'Remove files' }).click()
  await expect(page.getByText('notes.txt')).toHaveCount(0)
  await page.getByRole('button', { name: 'Collect a date' }).click()
  await expect(page.getByText('Use DatePicker with a visible label.')).toBeVisible()
  const prompt = page.getByLabel('Prompt', { exact: true })
  await prompt.fill('Custom prompt')
  await prompt.press('Enter')
  await expect(page.getByText('Custom prompt')).toBeVisible()
  await expect(page.getByText(/Choose one of the sample/)).toBeVisible()
  await expect(prompt).toHaveValue('')
}
