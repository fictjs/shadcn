import { expect } from '@playwright/test'

export async function checkGalleryControls(page, mount) {
  await mount('progress-example')
  await expect(page.getByRole('progressbar', { name: 'Upload progress' })).toHaveAttribute('aria-valuenow', '66')
  await expect(page.getByRole('progressbar', { name: 'document.pdf' })).toHaveAttribute('aria-valuenow', '45')
  const slider = page.getByRole('slider', { name: 'Adjust progress' })
  await slider.press('ArrowRight')
  await expect(slider).toHaveAttribute('aria-valuenow', '51')
  await expect(page.locator('[role=progressbar][aria-valuenow="51"]')).toHaveCount(1)

  await mount('slider-example')
  const range = page.locator('#slider-demo-temperature')
  await expect(range).toHaveAccessibleName('Temperature')
  await expect(range.getByRole('slider').first()).toHaveAccessibleName('Minimum')
  await expect(range.getByRole('slider').last()).toHaveAccessibleName('Maximum')
  await expect(page.getByRole('slider', { name: 'Bass' })).toBeVisible()
  await expect(page.getByRole('slider', { name: 'Volume (disabled)' })).toBeDisabled()
  await range.getByRole('slider').first().press('ArrowRight')
  await expect(page.getByText('0.4, 0.7')).toBeVisible()

  await mount('field-example')
  await expect(page.getByRole('slider', { name: 'Screen Brightness' })).toBeVisible()
  await expect(page.getByRole('group', { name: 'Price Range' }).getByRole('slider')).toHaveCount(2)
  await expect(page.getByRole('slider', { name: 'Invalid Slider' })).toHaveAttribute('aria-invalid', 'true')

  await mount('input-otp-example')
  const group = page.locator('[data-slot=input-otp]').filter({ has: page.locator('#with-separator') })
  const otp = group.locator('[data-otp-index]')
  await page.locator('label[for=with-separator]').click()
  await expect(otp.first()).toBeFocused()
  await page.keyboard.type('123456')
  await expect(otp.nth(5)).toHaveValue('6')
  await expect(otp.first()).toHaveValue('1')

  await mount('checkbox-example')
  const table = page.getByRole('table')
  const all = table.getByRole('checkbox', { name: 'Select all rows' })
  await all.press('Space')
  await expect(table.locator('tbody [data-state=selected]')).toHaveCount(4)
  await table.locator('#row-2').press('Space')
  await expect(all).toHaveAttribute('aria-checked', 'false')
  await expect(table.locator('tbody [data-state=selected]')).toHaveCount(3)
}
