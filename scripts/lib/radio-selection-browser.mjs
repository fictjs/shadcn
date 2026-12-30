import { expect } from '@playwright/test'

export async function checkRadioSelection(page, mount, example) {
  await mount(example)
  const radio = name => page.getByRole('radio', { name })
  const group = page.getByRole('radiogroup', { name: 'Delivery' })
  await expect(group).toHaveAttribute('aria-invalid', 'true')
  await expect(radio('Now')).toBeChecked()
  await expect(radio('Soon')).toBeDisabled()
  await expect(radio('Locked')).toBeChecked()
  await expect(radio('Locked')).toBeDisabled()
  await radio('Now').press('ArrowDown')
  await expect(radio('Later')).toBeFocused()
  await expect(radio('Later')).toBeChecked()
  await expect(group).not.toHaveAttribute('aria-invalid', 'true')
  await expect(page.locator('output')).toHaveText('later')
  expect(await page.locator('form').evaluate(form => new globalThis.FormData(form).get('time'))).toBe('later')
  await expect(page.locator('[isdisabled], [isinvalid]')).toHaveCount(0)
}
