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
  for (const [id, friday, sunday] of [['persian', 'weekend', 'weekday'], ['english', 'weekday', 'weekend']]) {
    await expect(day(id, '2024-03-22').locator('span')).toHaveAttribute('data-day-type', friday)
    await expect(day(id, '2024-03-24').locator('span')).toHaveAttribute('data-day-type', sunday)
  }
  await expect(page.locator('#document')).toHaveCSS('direction', 'rtl')
  for (const [label, locale, dir, content] of [
    ['Local date', 'fa-IR-u-ca-persian', 'rtl', '۱'],
    ['English date', 'en-US', 'ltr', '20'],
  ]) {
    const trigger = page.getByRole('button', { name: label })
    const text = await page.evaluate(locale => new Intl.DateTimeFormat(locale, { dateStyle: 'medium' })
      .format(new Date(2024, 2, 20)), locale)
    await expect(trigger).toHaveText(text)
    await expect(trigger).toHaveCSS('direction', dir)
    await trigger.click()
    const panel = page.locator('[data-slot=popover-content]')
    await expect(panel).toHaveCSS('direction', dir)
    const selected = panel.locator('[data-date="2024-03-20"]')
    await expect(selected).toHaveText(content)
    await expect(selected).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
  }
}
