import { expect } from '@playwright/test'

export async function checkGalleryInputs(page, mount) {
  await mount('input-group-example')
  await page.context().grantPermissions(['clipboard-write', 'clipboard-read'])
  const input = page.locator('#input-icon-both-10')
  await input.fill('Example draft')
  await page.getByRole('button', { name: 'Copy input' }).click()
  await expect(page.getByText('Copied to clipboard')).toBeVisible()
  expect(await page.evaluate(() => globalThis.navigator.clipboard.readText())).toBe('Example draft')
  await page.getByRole('button', { name: '+1', exact: true }).click()
  await page.getByRole('menuitem', { name: '+44' }).click()
  await expect(page.getByRole('button', { name: '+44' })).toBeFocused()
  const details = page.getByRole('button', { name: 'Connection security' })
  await details.press('Enter')
  await expect(page.getByText('Your connection is not secure.')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(details).toBeFocused()
  const text = page.locator('#textarea-header-footer-30')
  await text.fill('Hello')
  await expect(page.getByText('5/280 characters')).toBeVisible()
  await page.getByRole('button', { name: 'Send', exact: true }).first().click()
  await expect(text).toHaveValue('')
  await expect(page.getByText('0/280 characters')).toBeVisible()

  await mount('input-group-textarea')
  const editor = page.getByLabel('JavaScript editor')
  const copyCode = page.getByRole('button', { name: 'Copy code' })
  await expect(copyCode).toBeDisabled()
  await editor.fill('one\ntwo')
  await expect(page.getByText('Line 2, Column 4')).toBeVisible()
  await copyCode.click()
  await expect(page.getByRole('status')).toHaveText('Copied')
  expect(await page.evaluate(() => globalThis.navigator.clipboard.readText())).toBe('one\ntwo')
  await page.getByRole('button', { name: 'Reset editor' }).click()
  await expect(editor).toBeFocused()
  await expect(editor).toHaveValue('')
  await expect(copyCode).toBeDisabled()
  await expect(page.getByText('Line 1, Column 1')).toBeVisible()

  await mount('input-group-button')
  const copy = page.getByRole('button', { name: 'Copy', exact: true })
  await expect(copy.locator('svg')).toHaveAttribute('data-icon-name', 'CopyIcon')
  await copy.click()
  await expect(copy.locator('svg')).toHaveAttribute('data-icon-name', 'CheckIcon')
  await expect(page.getByRole('status')).toHaveText('Copied')
  expect(await page.evaluate(() => globalThis.navigator.clipboard.readText())).toBe(
    await page.getByLabel('Profile URL').inputValue(),
  )
  try {
    await page.evaluate(() => {
      globalThis.navigator.clipboard.writeText = async () => { throw new Error('Clipboard unavailable') }
    })
    await copy.click()
    await expect(page.getByRole('status')).toHaveText('Copy failed')
  } finally {
    await page.evaluate(() => { delete globalThis.navigator.clipboard.writeText })
  }
  const favorite = page.getByRole('button', { name: 'Favorite' })
  await favorite.press('Space')
  await expect(favorite).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Connection info' }).press('Enter')
  await expect(page.getByText('Your connection is not secure.')).toBeVisible()
  await page.keyboard.press('Escape')
}
