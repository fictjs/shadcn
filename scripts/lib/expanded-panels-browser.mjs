import { expect } from '@playwright/test'

export async function checkExpandedPanels(page, mount, example) {
  await mount(example)
  const button = name => page.getByRole('button', { name, exact: true })
  await expect(button('Details')).toHaveAttribute('aria-expanded', 'false')
  await button('Details').press('Enter')
  await expect(page.getByText('Info')).toBeVisible()
  await expect(page.getByText('Completed')).toBeVisible()
  await button('Trace details').press('Space')
  await expect(button('Details')).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByText('Completed')).toBeHidden()
  await expect(page.getByText('Persistent')).toBeVisible()
  await expect(button('Locked')).toBeDisabled()
  await expect(page.getByText('Logs')).toBeVisible()
  await button('Build').click()
  await expect(page.getByText('Logs')).toBeHidden()
  await expect(page.locator('[isexpanded], [defaultexpanded], [isdisabled]')).toHaveCount(0)
}
