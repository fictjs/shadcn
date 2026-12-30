import { expect } from '@playwright/test'

export async function checkSelectIcons(page, mount) {
  await mount('select-example')
  const rows = page.locator('[data-slot=example]').filter({ hasText: 'With Icons' })
  const trigger = rows.getByRole('combobox').first()
  const value = trigger.locator('[data-slot=select-value]')
  await expect(trigger.locator('svg[data-icon-name="ChevronDownIcon"]')).toBeVisible()
  await expect(trigger).toHaveAttribute('data-placeholder', '')
  await expect(value).toHaveText('Chart Type')
  await expect(value.locator('svg')).toHaveCount(1)
  await trigger.click()
  await page.getByRole('option', { name: 'Bar', exact: true }).click()
  await expect(trigger).not.toHaveAttribute('data-placeholder')
  await expect(value).toHaveText('Bar')
  await expect(value.locator('svg')).toHaveCount(1)
  await expect(rows.getByRole('combobox').last()).toHaveText('Chart Type')
}
