import { expect } from '@playwright/test'

export async function checkGalleryTooltips(page, mount) {
  await mount('tooltip-example')
  const trigger = page.getByRole('button', { name: 'Show Tooltip' }).first()
  await trigger.scrollIntoViewIfNeeded()
  await trigger.hover()
  const tip = page.getByRole('tooltip')
  await expect(tip).toHaveText('Add to library')
  await expect(trigger).toHaveAttribute('data-slot', 'tooltip-trigger')
  await expect(trigger).toHaveAttribute('aria-describedby', await tip.getAttribute('id'))
  await expect(page.locator('[data-slot=tooltip-content] [data-slot=tooltip-arrow]')).toHaveCount(1)
  await expect(page.locator('[data-slot=example-wrapper] [data-slot=tooltip-content]')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(tip).toHaveCount(0)
  await mount('kbd-example')
  const save = page.getByRole('button', { name: 'Save changes' })
  await save.scrollIntoViewIfNeeded()
  await save.evaluate(() => new Promise(resolve => globalThis.requestAnimationFrame(() => resolve())))
  await save.focus()
  await expect(tip).toContainText('Save Changes')
  await page.keyboard.press('Escape')
  await expect(tip).toHaveCount(0)
}
