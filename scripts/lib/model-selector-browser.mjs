import { Buffer } from 'node:buffer'
import { expect } from '@playwright/test'

export async function checkModelSelector(page, mount) {
  await mount('model-selector-demo')
  const picker = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Attach files' }).click()
  await (await picker).setFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('form') })
  await expect(page.getByText('notes.txt')).toBeVisible()
  await page.getByRole('button', { name: 'Remove files' }).click()
  await expect(page.getByText('notes.txt')).toHaveCount(0)
  const settings = page.getByRole('button', { name: 'Model settings' })
  const field = page.getByLabel('Prompt')
  const send = page.getByRole('button', { name: 'Send' })
  await expect(send).toBeDisabled()
  await settings.click()
  await page.getByRole('menuitemradio', { name: 'Claude Sonnet' }).click()
  await expect(settings).toContainText('Claude Sonnet')
  await settings.click()
  await page.getByRole('menuitemradio', { name: 'High' }).click()
  await field.fill('Check this')
  await field.press('Shift+Enter')
  await expect(field).toHaveValue('Check this\n')
  await field.press('Enter')
  await expect(page.getByRole('status')).toHaveText('Claude Sonnet 4.5 · High effort · Check this')
  await expect(field).toHaveValue('')
  await expect(send).toBeDisabled()
}
