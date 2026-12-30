import { expect } from '@playwright/test'

export async function checkSliderValues(page, mount, example) {
  await mount(example)
  const thumb = name => page.getByRole('slider', { name })
  const volume = thumb('Volume')
  await expect(volume).toHaveAttribute('aria-valuemin', '2')
  await expect(volume).toHaveAttribute('aria-valuemax', '8')
  await expect(thumb('Power')).toBeDisabled()
  await volume.press('ArrowRight')
  await expect(page.locator('output')).toHaveText('8.0||8|10,40')
  await expect(volume).toHaveAttribute('aria-valuenow', '8')
  await expect(volume).toBeFocused()
  await page.keyboard.press('Home')
  await expect(page.locator('output')).toHaveText('2.0||2|10,40')
  expect(await page.locator('form').evaluate(form => new globalThis.FormData(form).get('volume'))).toBe('2')
  await thumb('Minimum').press('ArrowRight')
  await expect(page.locator('output')).toHaveText('2.0|11-40|2|11,40')
  await expect(thumb('Minimum')).toBeFocused()
  await thumb('Temperature').press('ArrowLeft')
  await expect(page.locator('output')).toHaveText('-1.0|11-40|2|11,40')
  await expect(page.locator('[minvalue], [maxvalue], [isdisabled]')).toHaveCount(0)
}
