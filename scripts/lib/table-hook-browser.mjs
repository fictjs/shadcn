import { expect } from '@playwright/test'

export async function checkTableHook(page, mount, example) {
  await mount(example)
  const button = name => page.getByRole('button', { name, exact: true })
  await button('Sarah').click()
  await expect(page.locator('output')).toHaveText('0 / 1')
  await button('Next').click()
  await expect(page.locator('li')).toHaveText(['Toni'])
  await button('First').click()
  await button('Add').click()
  await expect(page.locator('li')).toHaveText(['Lee', 'Sarah'])
  await expect(button('Sarah')).toHaveAttribute('aria-pressed', 'true')
  await button('Rename').click()
  await expect(button('Sara')).toHaveAttribute('aria-pressed', 'true')
  await expect(button('Sarah')).toHaveCount(0)
  await page.getByRole('textbox').fill('TO')
  await expect(page.locator('li')).toHaveText(['Toni'])
}
