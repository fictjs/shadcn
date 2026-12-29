import { expect } from '@playwright/test'

export async function checkContext(page, mount) {
  await mount('context-demo')
  await page.getByRole('button', { name: /25% context/ }).click()
  await expect(page.getByRole('progressbar', { name: 'Context used' })).toHaveAttribute('aria-valuenow', '25')
  await expect(page.getByText('16,000 / 64,000')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByText('16,000 / 64,000')).toBeHidden()
}
