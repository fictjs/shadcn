import { checkGallery } from './gallery-check.mjs'
import { expect } from '@playwright/test'

export async function checkBusiness(page, mount, example) {
  await mount(example)
  await checkGallery(page, 'preview-02')
  const tile = name => page.locator('[data-preview="' + name + '"]')
  await tile('ReleaseCatalog').getByRole('button', { name: 'ETFs' }).click()
  await expect(tile('ReleaseCatalog')).toContainText('All markets')
  await expect(tile('ReleaseCatalog')).not.toContainText('Alpine')
  await tile('RecentTransactions').getByRole('button').first().click()
  await expect(tile('RecentTransactions')).toContainText('Debit card')
  await tile('FrontDoor').getByRole('button').click()
  await expect(tile('FrontDoor')).toContainText('Unlocked')
  const transfer = tile('TransferFunds')
  await transfer.getByRole('spinbutton').fill('17.5')
  await transfer.getByRole('button').click()
  await expect(transfer.locator('output')).toContainText('Checking → Savings · $17.50')
  await transfer.getByLabel('To account').selectOption('Checking')
  await expect(transfer.getByRole('button')).toBeDisabled()
  await expect(transfer.getByRole('alert')).toBeVisible()
  await expect(transfer.locator('output')).toHaveCount(0)
  const settings = tile('NotificationSettings')
  await settings.getByRole('checkbox').click()
  await expect(settings.getByRole('switch', { checked: true })).toHaveCount(3)
  await settings.getByRole('switch').first().click()
  await expect(settings.getByRole('checkbox')).toHaveAttribute('aria-checked', 'mixed')
}
