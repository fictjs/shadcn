import { expect } from '@playwright/test'

export async function checkCharts(page, mount, example) {
  await mount(example)
  const chart = page.getByRole('group', { name: 'Visits' })
  const points = chart.getByRole('button')
  await expect(page.locator('[data-chart-type]')).toHaveCount(7)
  await expect(points).toHaveCount(3)
  await expect(page.locator('svg[data-chart-type=pie] [data-chart-point] path')).toHaveCount(3)
  await expect(page.locator('svg[data-chart-type=radar] circle').first()).toBeAttached()
  const fills = await page.locator('svg linearGradient').evaluateAll(nodes => nodes.map(node => node.id))
  expect(new Set(fills).size).toBe(2)
  expect(await chart.locator('path').first().evaluate(node => node.namespaceURI)).toBe('http://www.w3.org/2000/svg')
  await points.first().focus()
  await expect(page.getByRole('tooltip')).toContainText('Jan, value 12')
  await page.keyboard.press('ArrowRight')
  await expect(points.nth(1)).toBeFocused()
  await expect(page.getByRole('tooltip')).toContainText('Feb, value 32')
  await page.keyboard.press('Enter')
  await expect(page.locator('output')).toHaveText('Feb')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('tooltip')).toHaveCount(0)
}
