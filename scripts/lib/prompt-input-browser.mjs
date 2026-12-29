import { Buffer } from 'node:buffer'
import { expect } from '@playwright/test'

export async function checkPromptInput(page, mount) {
  await mount('prompt-input-demo')
  const button = name => page.getByRole('button', { name, exact: true })
  const select = async names => {
    const chooser = page.waitForEvent('filechooser')
    await button('Attach files').click()
    await (await chooser).setFiles(names.map(name => ({ name, mimeType: 'text/plain', buffer: Buffer.from(name) })))
  }
  await select(['intro.txt', 'notes.txt'])
  await button('Remove intro.txt').click()
  await expect(button('Remove intro.txt')).toHaveCount(0)
  await select(['intro.txt'])
  await expect(button('Remove intro.txt')).toBeVisible()
  await expect(button('Send')).toBeDisabled()
  await page.getByLabel('Prompt').fill('Summarize these')
  await button('Send').click()
  await expect(page.getByRole('status')).toContainText('2 files · Summarize these')
  await expect(page.locator('[data-slot=attachment]')).toHaveCount(0)
  await expect(page.getByLabel('Prompt')).toHaveValue('')
}
