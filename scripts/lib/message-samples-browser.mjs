import { expect } from '@playwright/test'

export async function checkMessageSamples(page, mount) {
  const button = name => page.getByRole('button', { name, exact: true })
  await mount('message-actions')
  await button('Helpful').click()
  await expect(button('Helpful')).toHaveAttribute('aria-pressed', 'true')
  await button('Unhelpful').click()
  await expect(button('Helpful')).toHaveAttribute('aria-pressed', 'false')
  await mount('message-pattern')
  await button('Helpful').click()
  await button('Edit').click()
  await page.getByLabel('Question').fill('How do I build the app?')
  await button('Save').click()
  await expect(button('Helpful')).toHaveAttribute('aria-pressed', 'false')
  await expect(page.getByText(/Run pnpm build/)).toBeVisible()
  await page.context().grantPermissions(['clipboard-write', 'clipboard-read'])
  await button('Copy').click()
  await expect(button('Copied')).toBeVisible()
  expect(await page.evaluate(() => globalThis.navigator.clipboard.readText())).toContain('production bundle')
  await page.context().clearPermissions()
}
