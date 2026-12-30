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
    await expect(page.getByRole('tooltip')).toContainText('Desktop446')
    await area.last().press('Escape')
  }
  const firstBar = plot('bar').first().locator('[data-chart-point]').first()
  await expect(firstBar).toHaveAccessibleName('Jan, Desktop 186')
  const bar = firstBar.locator('rect[data-series]')
  await expect(bar).toHaveCSS('fill', 'rgb(37, 99, 235)')
  const theme = page.locator('html')
  try {
    await theme.evaluate(root => root.classList.add('dark'))
    await expect(bar).toHaveCSS('fill', 'rgb(96, 165, 250)')
  } finally {
    await theme.evaluate(root => root.classList.remove('dark'))
  }
  await page.getByRole('button', { name: /Mobile/ }).click()
  await expect(firstBar).toHaveAccessibleName('Jan, Mobile 80')
  const picker = page.getByLabel('Browser', { exact: true })
  await picker.selectOption('2')
  await expect(plot('pie')).toContainText('Firefox')
  await plot('pie').locator('[data-chart-point="1"]').press('Enter')
  await expect(picker).toHaveValue('1')
  await expect(plot('pie')).toContainText('200')
  await expect(plot('radar').locator('circle')).toHaveCount(10)
  await expect(plot('radial').locator('path[data-series]')).toHaveCount(10)
  await expect(plot('line').locator('rect[rx="1"]')).toHaveCount(6)
  await plot('bar').last().locator('[data-chart-point]').first().focus()
  await expect(page.getByRole('tooltip')).toContainText('Jan · 266 visits')
  await expect(page.getByRole('tooltip')).toContainText('Mobile 80 visits')
}
