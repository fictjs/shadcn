import { expect } from '@playwright/test'

export async function checkCalendarCells(page, mount, example) {
  await mount(example)
  const day = iso => page.locator('[data-date="' + iso + '"]:not([data-outside-month])')
  await expect(day('2024-02-10')).toHaveText('Day 10Booked')
  await expect(day('2024-02-20')).toHaveText('Day 20Off')
  await expect(day('2024-02-12')).toHaveText('Day 12Today')
  await expect(day('2024-02-17')).toHaveText('Day 17Weekend')
  const grid = page.getByRole('grid').first()
  await expect(grid.locator('[data-date="2024-01-31"] [data-boundary=outside]')).toHaveText('Day 31')
  await expect(grid.locator('[data-date="2024-03-01"] [data-boundary=visible]')).toHaveText('Day 1')
  await day('2024-02-28').locator('small').click()
  await day('2024-03-01').press('Enter')
  await expect(day('2024-02-28')).toHaveText('Day 28Arrive')
  await expect(day('2024-02-29')).toHaveText('Day 29Stay')
  await expect(day('2024-03-01')).toHaveText('Day 1Leave')
  await expect(day('2024-03-01')).toBeFocused()
}
