import { expect } from '@playwright/test'

export async function checkTurnAnchors(page, mount, example) {
  await mount(example)
  const box = page.getByRole('region', { name: 'Messages' })
  const button = name => page.getByRole('button', { name })
  const position = () => box.evaluate(node => node.scrollTop)
  const spacer = box.locator('[data-message-scroller-spacer]')
  await expect.poll(position).toBe(440)
  await button('Start turn').click()
  await expect.poll(position).toBe(608)
  await button('Collapse').click()
  await expect(spacer).toBeVisible()
  await expect.poll(position).toBe(608)
  await button('Expand').click()
  await expect(spacer).toBeHidden()
  await expect.poll(position).toBe(608)
  await button('Auto scroll').click()
  await button('Collapse').click()
  await expect(spacer).toBeVisible()
  await button('Expand').click()
  await expect.poll(position).toBe(700)
  await expect(spacer).toBeHidden()
}
