import { expect } from '@playwright/test'

export async function checkGalleryChart(page, mount) {
  await mount('chart-demo')
  const point = page.locator('[data-chart-point]').first()
  for (const [device, value] of [['Desktop', '222'], ['Mobile', '150']]) {
    const series = page.getByRole('button', { name: new RegExp(device) })
    await series.click()
    await expect(series).toHaveAttribute('aria-pressed', 'true')
    await expect(point).toHaveAccessibleName('Apr 1, ' + device + ' ' + value)
    await point.focus()
    await expect(page.getByRole('tooltip')).toHaveText('Apr 1' + device + value)
    await point.press('Escape')
  }

  await mount('chart-example')
  const plots = page.locator('[data-chart-type]')
  await expect(plots).toHaveCount(6)
  for (const [index, label] of ['Desktop186', 'Mobile80', 'Mobile80', 'Visitors275', 'Visitors1,260', 'Mobile80'].entries()) {
    const plot = plots.nth(index)
    const first = plot.locator('[data-chart-point]').first()
    await first.focus()
    await expect(page.getByRole('tooltip')).toContainText(label)
    await first.press('Escape')
    await expect(page.getByRole('tooltip')).toHaveCount(0)
  }

  await mount('chart-rtl')
  const months = page.locator('[data-chart-point]')
  const legend = page.locator('[data-slot=chart-legend-content]')
  for (const [lang, january, june, desktop, mobile] of [
    ['ar', 'يناير', 'يونيو', 'سطح المكتب', 'الجوال'],
    ['en', 'January', 'June', 'Desktop', 'Mobile'],
    ['he', 'ינואר', 'יוני', 'מחשב', 'נייד'],
  ]) {
    await page.getByLabel('Preview language').selectOption(lang)
    const rtl = lang !== 'en'
    await expect(legend).toContainText(desktop)
    await expect(legend).toContainText(mobile)
    await expect(months.first()).toHaveAccessibleName(january + ', ' + desktop + ' 186, ' + mobile + ' 80')
    await expect(months.first().locator('text')).toHaveText(january.slice(0, 3))
    await expect(months.last().locator('text')).toHaveText(june.slice(0, 3))
    expect((await months.first().boundingBox()).x > (await months.last().boundingBox()).x).toBe(rtl)
    await months.first().focus()
    const tooltip = page.getByRole('tooltip')
    await expect(tooltip).toContainText(january)
    await expect(tooltip).toContainText(desktop + '186')
    await months.first().press(rtl ? 'ArrowRight' : 'ArrowLeft')
    await expect(months.last()).toBeFocused()
    await expect(tooltip).toContainText(june)
    await expect(tooltip).toContainText(mobile + '140')
    await page.keyboard.press('Escape')
  }
}
