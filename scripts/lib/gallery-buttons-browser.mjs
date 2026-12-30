import { expect } from '@playwright/test'

export async function checkGalleryButtons(page, mount) {
  await mount('button-demo')
  const submit = page.getByRole('button', { name: 'Submit' }).locator('svg')
  await expect(submit).toHaveAttribute('stroke', 'currentColor')
  await expect(submit).toHaveAttribute('fill', 'none')
  await expect(submit).toHaveAttribute('width', '16')

  await mount('button-group-example')
  const voice = page.getByRole('button', { name: 'Voice mode' })
  const input = page.getByRole('textbox', { name: 'Message draft' })
  await input.scrollIntoViewIfNeeded()
  // Scroll events dismiss the tooltip. Flush the positioning scroll before tabbing.
  await input.evaluate(() => new Promise(resolve => globalThis.requestAnimationFrame(() => resolve())))
  await input.focus()
  await input.press('Tab')
  await expect(voice).toBeFocused()
  await expect(page.getByRole('tooltip')).toHaveText('Voice Mode')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('tooltip')).toHaveCount(0)
  await mount('toggle-group-example')
  await page.getByLabel('Medium', { exact: true }).click()
  await expect(page.getByText('font-medium', { exact: true })).toBeVisible()
}
