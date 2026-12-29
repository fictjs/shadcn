import { expect } from '@playwright/test'

export async function checkCalendarBlocks(page, mount, example) {
  await mount(example)
  const enabled = page.locator('#multiple [aria-selected="false"][data-date]:not([data-outside-month])')
  for (let i = 0; i < 5; i++) await enabled.first().click()
  await expect(page.locator('#multiple output')).toHaveText('5 of 5 days selected')
  const visits = page.locator('#filter [data-chart-point]')
  await expect(visits).toHaveCount(15)
  await page.locator('#filter [data-slot="date-picker"]').click()
  await page.locator('[data-date="2026-04-11"]:not([data-outside-month])').last().click()
  await page.locator('[data-date="2026-04-14"]:not([data-outside-month])').last().click()
  await expect(visits).toHaveCount(4)
  await page.getByRole('button', { name: 'Add event' }).click()
  await expect(page.locator('#events li')).toHaveCount(3)
  await page.locator('#events [aria-selected="false"][data-date]:not([data-outside-month])').first().click()
  await expect(page.locator('#events li')).toHaveCount(0)
  await page.getByRole('button', { name: 'Pick a date' }).click()
  const drawer = page.getByRole('dialog')
  await expect(drawer).toBeVisible()
  await drawer.locator('[data-date]:not([data-outside-month])').first().click()
  await expect(drawer).toHaveCount(0)
  await expect(page.locator('#drawer button')).not.toHaveText('Pick a date')
}
