import { expect } from '@playwright/test'

export async function checkChartBlocks(page, mount, example) {
  await mount(example)
  const plot = kind => page.locator('[data-chart-type="' + kind + '"]')
  await expect(plot('area').locator('linearGradient')).toHaveCount(2)
  const area = plot('area').locator('[data-chart-point]')
  const period = page.getByLabel('Period', { exact: true })
  await expect(period).toHaveValue('90d')
  for (const [range, count, first] of [
    ['90d', 91, 'Apr 1, Mobile 150, Desktop 222'],
    ['30d', 31, 'May 31, Mobile 230, Desktop 178'],
    ['7d', 8, 'Jun 23, Mobile 530, Desktop 480'],
  ]) {
    await period.selectOption(range)
    await expect(area).toHaveCount(count)
    await expect(area.first()).toHaveAccessibleName(first)
    await expect(area.last()).toHaveAccessibleName('Jun 30, Mobile 400, Desktop 446')
    await area.last().focus()
    await expect(plot('area').locator('..').getByRole('tooltip')).toContainText('Desktop446')
    await area.last().press('Escape')
  }
  const firstBar = plot('bar').first().locator('[data-chart-point]').first()
  const bar = firstBar.locator('rect[data-series]')
  // The reference uses chart-2 for desktop bars and chart-1 for desktop lines.
  await expect(bar).toHaveCSS('fill', 'rgb(13, 148, 136)')
  const theme = page.locator('html')
  try {
    await theme.evaluate(root => root.classList.add('dark'))
    await expect(bar).toHaveCSS('fill', 'rgb(45, 212, 191)')
  } finally {
    await theme.evaluate(root => root.classList.remove('dark'))
  }
  for (const kind of ['bar', 'line']) {
    const graph = plot(kind).first()
    const controls = graph.locator('xpath=ancestor::*[@data-slot="card"][1]').getByRole('group', { name: 'Device' })
    const points = graph.locator('[data-chart-point]')
    await expect(points).toHaveCount(91)
    await expect(points.first().locator('text')).toHaveText('Apr 1')
    const desktop = controls.getByRole('button', { name: /Desktop.*24,828/ })
    const mobile = controls.getByRole('button', { name: /Mobile.*25,010/ })
    await expect(desktop).toHaveAttribute('aria-pressed', 'true')
    await expect(points.first()).toHaveAccessibleName('Apr 1, 2024, Desktop 222')
    await mobile.click()
    await expect(mobile).toHaveAttribute('aria-pressed', 'true')
    if (kind === 'bar') await expect(bar).toHaveCSS('fill', 'rgb(37, 99, 235)')
    await expect(points.first()).toHaveAccessibleName('Apr 1, 2024, Mobile 150')
    await points.last().focus()
    await expect(graph.locator('..').getByRole('tooltip')).toContainText('Jun 30, 2024')
    await expect(graph.locator('..').getByRole('tooltip')).toContainText('Mobile400')
    await desktop.click()
    await expect(points.last()).toHaveAccessibleName('Jun 30, 2024, Desktop 446')
  }
  const picker = page.getByLabel('Month', { exact: true })
  const pie = plot('pie').first()
  await expect(picker.locator('option')).toHaveText(['January', 'February', 'March', 'April', 'May'])
  await picker.selectOption('march')
  await expect(pie).toContainText('237')
  await expect(pie).toContainText('Visitors')
  await pie.locator('[data-chart-point="1"]').press('Enter')
  await expect(picker).toHaveValue('february')
  await expect(pie).toContainText('305')
  await expect(plot('pie').nth(1).locator('path[data-series]')).toHaveCount(10)
  await expect(plot('pie').nth(1).locator('[data-chart-point]').first()).toHaveAccessibleName('January, Mobile 80, Desktop 186')
  await expect(plot('pie').nth(2)).toContainText('1,125')
  await expect(plot('radar').first().locator('circle')).toHaveCount(16)
  await expect(plot('radar').nth(1).locator('text')).toHaveText(['0', '76.25', '152.5', '228.75', '305'])
  await expect(plot('radar').last().locator('[data-chart-point]').first().locator('text')).toHaveText(['186/80', 'January'])
  const stacked = plot('radial').first()
  await expect(stacked.locator('path[data-series]')).toHaveCount(2)
  await expect(stacked.locator('[data-chart-point]')).toHaveAccessibleName('January, Mobile 570, Desktop 1260')
  await expect(stacked).toContainText('1,830')
  for (const [index, value] of ['1,260', '200'].entries()) {
    const single = plot('radial').nth(index + 1)
    await expect(single.locator('circle')).toHaveCount(1)
    await expect(single.locator('path[data-series]')).toHaveCount(1)
    await expect(single).toContainText(value)
    await single.locator('[data-chart-point]').focus()
    await expect(single.locator('..').getByRole('tooltip')).toHaveCount(0)
  }
  await expect(plot('line').locator('rect[rx="1"]')).toHaveCount(6)
  const activity = plot('bar').last()
  const tip = page.locator('[data-slot=chart-tooltip]').getByRole('tooltip')
  await expect(tip).toContainText('Total 800 kcal')
  const monday = activity.locator('[data-chart-point]').first()
  await monday.focus()
  await expect(tip).toContainText('Total 750 kcal')
  await expect(tip).toContainText('Swimming 300 kcal')
  await monday.press('Escape')
  await expect(tip).toBeHidden()
}
