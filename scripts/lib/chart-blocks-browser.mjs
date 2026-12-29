import { expect } from '@playwright/test'

export async function checkChartBlocks(page, mount, example) {
  await mount(example)
  const plot = kind => page.locator('[data-chart-type="' + kind + '"]')
  await expect(plot('area').locator('linearGradient')).toHaveCount(2)
  await expect(plot('area').locator('[data-chart-point]')).toHaveCount(6)
  await page.getByLabel('Period', { exact: true }).selectOption('3')
  await expect(plot('area').locator('[data-chart-point]')).toHaveCount(3)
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
