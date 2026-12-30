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
  await expect(page.getByRole('button', { name: '+44' })).toBeVisible()
  const text = page.locator('#textarea-header-footer-30')
  await text.fill('Hello')
  await expect(page.getByText('5/280 characters')).toBeVisible()
  await page.getByRole('button', { name: 'Send', exact: true }).first().click()
  await expect(text).toHaveValue('')
  await expect(page.getByText('0/280 characters')).toBeVisible()
}
