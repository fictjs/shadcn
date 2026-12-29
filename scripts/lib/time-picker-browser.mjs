import { expect } from '@playwright/test'

export async function checkTimePicker(page, mount, example) {
  await mount(example)
  const start = page.getByLabel('Start')
  const end = page.getByLabel('End')
  await expect(start).toHaveAttribute('step', '1')
  await expect(end).toHaveValue('10:30')
  await start.fill('09:22:35')
  await expect(page.locator('output')).toHaveText('09:22:35')
  await end.fill('18:30')
  expect(await end.evaluate(input => input.validity.rangeOverflow)).toBe(true)
  await page.getByLabel('Locked').fill('12:00')
  await expect(page.getByLabel('Locked')).toHaveValue('15:00')
  await page.getByRole('button', { name: 'Reset' }).click()
  await expect(end).toHaveValue('10:30')
  await expect(start).toHaveValue('09:22:35')
  expect(await page.locator('form').evaluate(form => Object.fromEntries(new globalThis.FormData(form))))
    .toEqual({ start: '09:22:35', end: '10:30' })
}
