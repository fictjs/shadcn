import { expect } from '@playwright/test'

export async function checkCalendarLayout(page, mount, example) {
  await mount(example)
  const month = page.locator('#natural')
  await expect(month.locator('[data-date]')).toHaveCount(35)
  await expect(month.locator('[data-slot=calendar-title]')).toHaveText('February')
  const next = month.getByRole('button', { name: 'Next month' })
  for (let i = 0; i < 3; i++) await next.click()
  await expect(month.locator('[data-slot=calendar-title]')).toHaveText('May')
  await expect(month.locator('[data-date]')).toHaveCount(42)
  await expect(month.locator('[data-date="2021-05-31"]')).toBeVisible()
  await expect(page.locator('#custom [data-date]')).toHaveCount(28)
  await expect(page.locator('#custom [data-slot=calendar-title]')).toHaveText('Month 2')
  await expect(page.locator('#two [data-date]')).toHaveCount(84)
  await expect(page.getByLabel('Choose the Month').first().locator('option:checked')).toHaveText('February')
  await expect(page.getByLabel('Choose the Year').last().locator('option:checked')).toHaveText('24')
  await expect(page.locator('[weeksinmonth], [headerformat]')).toHaveCount(0)
}
