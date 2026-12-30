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

  const year = await page.evaluate(() => new Date().getFullYear())
  const day = date => page.locator('[data-date="' + date + '"]:not([data-outside-month])')
  await mount('calendar-booked-dates')
  await expect(page.locator('[data-unavailable=true]')).toHaveCount(15)
  await day(year + '-02-11').press('ArrowRight')
  await expect(day(year + '-02-12')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(day(year + '-02-03')).toHaveAttribute('aria-selected', 'true')
  await day(year + '-02-27').click()
  await expect(day(year + '-02-27')).toHaveAttribute('aria-selected', 'true')

  await mount('calendar-custom-days')
  await expect(page.getByRole('grid')).toHaveCount(1)
  await expect(page.locator('[data-date] small')).toHaveCount(31)
  await expect(day(year + '-12-08')).toHaveAttribute('data-range-start', 'true')
  await expect(day(year + '-12-18')).toHaveAttribute('data-range-end', 'true')
  for (let i = 1; i <= 7; i++) {
    const price = new Date(year, 11, i).getDay() % 6 === 0 ? '$120' : '$100'
    await expect(day(year + '-12-0' + i).locator('small')).toHaveText(price)
  }
  await day(year + '-12-21').locator('small').click()
  await day(year + '-12-24').press('Enter')
  await expect(day(year + '-12-21')).toHaveAttribute('data-range-start', 'true')
  await expect(day(year + '-12-24')).toHaveAttribute('data-range-end', 'true')

  await mount('calendar-presets')
  await expect(page.locator('[data-date]')).toHaveCount(42)
  const preset = page.getByRole('button', { name: 'In 2 weeks' })
  await preset.press('Enter')
  const inTwoWeeks = await page.evaluate(() => {
    const next = new Date()
    next.setDate(next.getDate() + 14)
    return [next.getFullYear(), String(next.getMonth() + 1).padStart(2, '0'), String(next.getDate()).padStart(2, '0')].join('-')
  })
  await expect(day(inTwoWeeks)).toHaveAttribute('aria-selected', 'true')
  await expect(day(inTwoWeeks)).toHaveAttribute('tabindex', '0')
  await expect(preset).toBeFocused()
}
