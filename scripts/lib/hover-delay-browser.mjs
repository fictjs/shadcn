import { expect } from '@playwright/test'

export async function checkHoverDelay(page, mount, example) {
  await mount(example)
  const trigger = page.getByRole('button', { name: 'Show profile' })
  const content = page.locator('[data-slot=hover-card-content]')
  await expect(trigger).not.toHaveAttribute('delay')
  await expect(trigger).not.toHaveAttribute('closedelay')
  await trigger.hover()
  await expect(content).toHaveText('Ada Lovelace')
  await expect(page.locator('output')).toHaveText('pointer')
  await page.mouse.move(0, 0)
  await expect(content).not.toBeAttached()
  await trigger.focus()
  await expect(content).toBeVisible()
  await expect(page.locator('output')).toHaveText('focus')
  await page.getByRole('button', { name: 'Outside' }).focus()
  await expect(content).not.toBeAttached()
}
