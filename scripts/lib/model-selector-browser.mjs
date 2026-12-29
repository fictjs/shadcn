import { expect } from '@playwright/test'

export async function checkModelSelector(page, mount) {
  await mount('model-selector-demo')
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
  await expect(page.getByRole('status')).toHaveText('Claude Sonnet · High effort · Check this')
  await expect(field).toHaveValue('')
  await expect(send).toBeDisabled()
}
