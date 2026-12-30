import { expect } from '@playwright/test'

export async function checkOverlayDirection(page, mount, example) {
  await mount(example)
  const button = name => page.getByRole('button', { name, exact: true })
  const panel = name => page.locator('[data-slot="' + name + '-content"]')
  async function dismiss(name) {
    await page.keyboard.press('Escape')
    await expect(button(name)).toBeFocused()
  }
  for (const [name, slot] of [['Write', 'dialog'], ['Files', 'sheet'], ['Check', 'alert-dialog']]) {
    await button(name).click()
    await expect(panel(slot)).toHaveCSS('direction', 'rtl')
    await expect(panel(slot).locator('[data-slot=' + slot + '-header]')).toHaveCSS('text-align', 'start')
    if (name === 'Write') {
      await button('Tools').click()
      await expect(panel('popover')).toHaveAttribute('data-side', 'right')
      await expect(panel('popover')).toHaveCSS('direction', 'rtl')
      await dismiss('Tools')
    }
    await dismiss(name)
  }
  await button('Override').click()
  await expect(panel('popover')).toHaveAttribute('data-side', 'left')
  await expect(panel('popover')).toHaveCSS('direction', 'ltr')
  await dismiss('Override')
  await button('Hint').focus()
  await expect(panel('tooltip')).toHaveAttribute('data-side', 'right')
  await expect(panel('tooltip')).toHaveCSS('direction', 'rtl')
  await page.keyboard.press('Escape')
  await button('Profile').hover()
  await expect(panel('hover-card')).toHaveAttribute('data-side', 'left')
  await expect(panel('hover-card')).toHaveCSS('direction', 'rtl')
  await page.mouse.move(0, 0)
  await expect(panel('hover-card')).toBeHidden()

  for (const slot of ['dialog', 'drawer', 'sheet']) {
    await mount(slot + '-rtl')
    const trigger = page.locator('[data-slot=' + slot + '-trigger]')
    for (const [lang, dir] of [['ar', 'rtl'], ['en', 'ltr'], ['he', 'rtl']]) {
      await page.getByLabel('Preview language').selectOption(lang)
      await expect(trigger).toHaveCSS('direction', dir)
      await expect(trigger).toHaveAttribute('lang', lang)
      await trigger.press('Enter')
      const dialog = page.getByRole('dialog')
      await expect(dialog).toHaveCSS('direction', dir)
      await expect(dialog).toHaveAttribute('lang', lang)
      if (slot === 'drawer') {
        const name = { ar: 'النشاط الأخير', en: 'Recent activity', he: 'פעילות אחרונה' }[lang]
        const chart = dialog.getByRole('group', { name, exact: true })
        const bars = chart.locator('rect[data-series]')
        await expect(bars).toHaveCount(13)
        const tick = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : lang).format(400)
        await expect(chart.locator('text').first()).toHaveText(tick)
        const first = await bars.first().boundingBox()
        const last = await bars.last().boundingBox()
        expect(first.x > last.x).toBe(dir === 'rtl')
        expect(first.height).toBeGreaterThan(last.height)
      }
      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
      await expect(trigger).toBeFocused()
    }
  }
}
