import { expect } from '@playwright/test'

export async function checkCalendarMultiple(page, mount) {
  await mount('calendar-multiple')
  await expect(page.locator('[data-slot=calendar-next]')).toHaveAttribute('data-variant', 'outline')
  const weekdays = await page.getByRole('columnheader').allTextContents()
  expect(weekdays).toHaveLength(7)
  expect(weekdays.every(label => Array.from(label).length === 1)).toBe(true)
  const cells = page.locator('[data-date]:not([data-outside-month])')
  for (let i = 5; i < 10; i++) await cells.nth(i).click()
  await expect(page.locator('output')).toContainText('4 of 4')
  await cells.nth(6).click()
  await expect(page.locator('output')).toContainText('3 of 4')
}
