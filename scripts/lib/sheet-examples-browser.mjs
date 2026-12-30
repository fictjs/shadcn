import { expect } from '@playwright/test'

export async function checkSheetExamples(page, mount) {
  const panel = page.getByRole('dialog')
  const corner = panel.locator('[data-slot=sheet-close][aria-label]')
  const open = name => page.getByRole('button', { name, exact: true })
  async function checkClose(trigger, side, label) {
    await trigger.press('Enter')
    await expect(panel).toHaveAttribute('data-side', side)
    await expect(corner).toHaveCount(1)
    await expect(corner).toHaveAccessibleName(label)
    await expect(corner).toHaveAttribute('data-variant', 'ghost')
    await expect(corner).toHaveAttribute('data-size', 'icon-sm')
    await expect(corner).toHaveCSS('width', '32px')
    await expect(corner).toHaveCSS('height', '32px')
    await expect(corner.locator('svg[data-icon-library]')).toBeVisible()
    await corner.press('Space')
    await expect(panel).toBeHidden()
    await expect(trigger).toBeFocused()
  }
  await mount('sheet-demo')
  await checkClose(open('Open'), 'right', 'Close')
  await open('Open').click()
  await panel.locator('[data-slot=sheet-footer]').getByRole('button', { name: 'Close' }).click()
  await expect(panel).toBeHidden()

  await mount('sheet-side')
  for (const side of ['top', 'right', 'bottom', 'left']) {
    await checkClose(open(new RegExp('^' + side + '$', 'i')), side, 'Close')
  }

  await mount('sheet-rtl')
  for (const [locale, trigger, label] of [
    ['ar', 'فتح', 'إغلاق'], ['he', 'פתח', 'סגור'], ['en', 'Open', 'Close'],
  ]) {
    await page.getByLabel('Preview language').selectOption(locale)
    await checkClose(open(trigger), locale === 'en' ? 'right' : 'left', label)
  }

  await mount('sheet-no-close-button')
  const trigger = open('Open Sheet')
  await trigger.press('Enter')
  await expect(panel).toBeVisible()
  await expect(panel.getByRole('button')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  await expect(trigger).toBeFocused()
}
