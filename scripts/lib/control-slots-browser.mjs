import { expect } from '@playwright/test'

export async function checkControlSlots(page, mount, example) {
  await mount(example)
  const slot = name => page.locator('[data-slot="' + name + '"]')
  for (const name of ['label', 'input', 'input-group-control', 'textarea', 'separator', 'checkbox', 'checkbox-indicator',
    'radio-group', 'radio-group-item', 'radio-group-indicator', 'slider', 'slider-track', 'slider-range',
    'switch', 'switch-thumb', 'toggle', 'spinner']) {
    await expect(slot(name), name).toHaveCount(1)
  }
  await expect(slot('slider-thumb')).toHaveCount(2)
  await expect(slot('button')).toHaveCount(2)
  for (const button of [page.getByRole('button', { name: 'Send' }), page.getByRole('link', { name: 'Help' })]) {
    await expect(button).toHaveAttribute('data-variant', 'default')
    await expect(button).toHaveAttribute('data-size', 'default')
  }
  await slot('label').click()
  await expect(slot('input')).toBeFocused()
  await slot('checkbox').press('Space')
  await expect(slot('checkbox')).toHaveAttribute('aria-checked', 'false')
  await slot('toggle').click()
  await expect(slot('toggle')).toHaveAttribute('aria-pressed', 'true')
}
