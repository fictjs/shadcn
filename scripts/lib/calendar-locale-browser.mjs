import { expect } from '@playwright/test'

export async function checkCalendarLocale(page, mount, example) {
  await mount(example)
  await expect(page.locator('#spanish [data-slot=calendar-title]').first()).toContainText('febrero')
  await expect(page.locator('#spanish [data-slot=calendar-title]').last()).toContainText('marzo')
  await expect(page.locator('#spanish [role=columnheader]').first()).toContainText('lun')
  const day = (id, date) => page.locator('#' + id + ' [data-date="' + date + '"]')
  await expect(page.locator('#persian')).toHaveCSS('direction', 'rtl')
  await expect(day('persian', '2024-03-20')).toHaveText('۱')
  await day('persian', '2024-03-20').press('ArrowLeft')
  await expect(day('persian', '2024-03-21')).toBeFocused()
  await expect(page.locator('#english')).toHaveCSS('direction', 'ltr')
  await expect(day('english', '2024-03-20')).toHaveText('20')
  await day('english', '2024-03-20').press('ArrowLeft')
  await expect(day('english', '2024-03-19')).toBeFocused()
  await expect(page.locator('#document')).toHaveCSS('direction', 'rtl')
}
