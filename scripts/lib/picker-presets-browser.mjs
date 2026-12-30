import { expect } from '@playwright/test'

export async function checkPickerPresets(page, mount) {
  await mount('date-picker-with-presets')
  const trigger = page.locator('[data-slot=date-picker]')
  await expect(trigger).toHaveText('Pick a date')
  await expect(trigger.locator('svg')).toHaveAttribute('data-icon-name', 'ChevronDownIcon')
  await page.getByRole('button', { name: 'Tomorrow' }).click()
  const tomorrow = await trigger.textContent()
  await expect(trigger).not.toHaveText('Pick a date')
  await page.getByRole('button', { name: 'Next week' }).click()
  await expect(trigger).not.toHaveText(tomorrow)
  await mount('data-picker-with-dropdowns')
  await trigger.click()
  await expect(page.getByRole('combobox', { name: 'Choose the Month' })).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Choose the Year' })).toBeVisible()
  await page.keyboard.press('Escape')
  await mount('date-picker-with-range')
  await expect(trigger).toContainText(' – ')
  await expect(trigger.locator('svg')).toHaveAttribute('data-icon-name', 'CalendarIcon')
  await trigger.click()
  await expect(page.getByRole('grid')).toHaveCount(2)
}
