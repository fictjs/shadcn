import { readFileSync } from 'node:fs'
import { URL } from 'node:url'
import { expect } from '@playwright/test'

const { galleries, previews, homeCards } = JSON.parse(readFileSync(new URL('../../test/fixtures/react-registry.json', import.meta.url), 'utf8'))

const catalog = JSON.parse(readFileSync(new URL('../../apps/v4/registry/create-items.json', import.meta.url), 'utf8'))
const demos = new Set([
  ...catalog.example,
  ...[...catalog.block, ...catalog.chart].map(name => 'block-' + name.replaceAll('/', '-')),
])

const chartCatalog = JSON.parse(readFileSync(new URL('../../src/registry/builtin/chart-content.json', import.meta.url), 'utf8'))

async function checkChartCard(page, name) {
  const card = chartCatalog.cards[name]
  const plot = page.locator('#app [data-chart-type]')
  await expect(plot, name).toHaveAccessibleName(card.title)
  const footer = page.locator('#app [data-slot=card-footer]')
  await expect(footer, name).toHaveCount(card.footer ? 1 : 0)
  if (card.footer) {
    await expect(footer, name).toContainText('Trending up by 5.2% this month')
    await expect(footer, name).toContainText(card.footer)
    await expect(footer.locator('svg[data-icon-name]'), name).toHaveCount(1)
  }
  const legend = page.locator('#app [data-slot=chart-legend-content]')
  await expect(legend, name).toHaveCount(card.legend ? 1 : 0)
  if (card.legend) {
    const iconCount = Object.values(card.config).filter(entry => entry.icon).length
    await expect(legend.locator('svg[data-icon-name]'), name).toHaveCount(iconCount)
  }
  if (card.axes) {
    await expect(plot.locator('path[stroke-dasharray="3 3"]'), name).toHaveCount(card.grid ? 5 : 0)
    const ticks = plot.locator('g:not([data-chart-point]) > text')
    await expect(ticks, name).toHaveCount(card.axes === 'xy' ? 5 : 0)
  }
  if (card.curve) {
    const paths = plot.locator('path[data-series]')
    const selected = name === 'chart-line-interactive' ? 1 : card.series.length
    const pathCount = selected * (name.startsWith('chart-area-') ? 2 : 1)
    await expect(paths, name).toHaveCount(pathCount)
    await expect(plot.locator('linearGradient'), name).toHaveCount(card.gradient ? card.series.length : 0)
    const path = await paths.last().getAttribute('d')
    expect(path, name).toMatch(card.curve === 'step' ? /H.*V/ : card.curve === 'linear' ? /L/ : /C/)
  }
  const points = plot.locator('[data-chart-point]')
  if (name === 'chart-bar-label-custom') await expect(points.first().locator('text')).toHaveText(['January', '186'])
  if (name === 'chart-pie-label-list') await expect(points.first().locator('text')).toHaveText('Chrome')
  if (name === 'chart-pie-label-custom' || name === 'chart-pie-label') {
    await expect(points.first().locator('text')).toHaveText('275')
    await expect(points.first().locator('path')).toHaveCount(name === 'chart-pie-label' ? 2 : 1)
  }
  if (name.startsWith('chart-tooltip-')) {
    const tip = page.locator('#app [role=tooltip]')
    await expect(tip, name).toContainText('380')
    await expect(tip, name).toContainText('420')
    await expect(plot.locator('[data-slot=chart-cursor]'), name).toHaveCount(0)
    await expect(points.first().locator('text'), name).toHaveText('Mon')
    const variant = name.slice('chart-tooltip-'.length)
    if (variant === 'icons') await expect(tip.locator('svg[data-icon-name]')).toHaveCount(2)
    if (variant === 'indicator-line') await expect(tip.locator('[data-indicator=line]')).toHaveCount(2)
    if (['label-none', 'indicator-none'].includes(variant)) await expect(tip.locator('[data-indicator]')).toHaveCount(0)
    if (['label-none', 'icons'].includes(variant)) await expect(tip.locator('strong')).toHaveCount(0)
    if (variant === 'label-formatter') await expect(tip).toContainText('July 16, 2024')
    if (variant === 'label-custom') await expect(tip).toContainText('Activities')
    if (variant === 'formatter') await expect(tip).toContainText('Running 380 kcal')
  }
  if (card.data === 'daily') {
    await expect(points, name).toHaveCount(91)
    return
  }
  // Pie series are drawn from the outer ring inwards. The reference
  // declares its inner desktop ring first.
  const order = name === 'chart-pie-stacked' ? [...card.series].reverse() : card.series
  const labels = chartCatalog.data[card.data].map(row => {
    const category = row.month ?? row.browser ?? row.date
    const title = category[0].toUpperCase() + category.slice(1)
    return [title, ...order.map(key => card.config[key].label + ' ' + row[key])].join(', ')
  })
  expect(await points.evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label'))), name).toEqual(labels)
}

async function checkAccessibleControls(page, name) {
  const root = page.locator('#app')
  // A button used as a tab, option picker or switch has a different computed
  // role. Check its exposed name even when the control displays a value.
  const roles = ['button', 'link', 'tab', 'switch', 'checkbox', 'radio', 'radiogroup', 'combobox', 'listbox', 'slider']
  const unnamed = roles.map(role => root.getByRole(role, { name: '', exact: true }))
    .reduce((found, candidates) => found.or(candidates))
  await expect(unnamed, name).toHaveCount(0)
  const issues = await root.evaluate(element => {
    const ids = Array.from(element.querySelectorAll('[id]'), node => node.id)
    const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index)
    const missingControls = Array.from(element.querySelectorAll('label[for]'))
      .filter(label => !label.control).map(label => label.htmlFor)
    const unnamedFields = Array.from(element.querySelectorAll('input:not([type=hidden]), select, textarea'))
      .filter(field => field.getClientRects().length && !field.closest('[aria-hidden=true]') &&
        !field.labels?.length && !field.ariaLabel && !field.hasAttribute('aria-labelledby') && !field.title && !field.placeholder)
      .map(field => field.id || field.dataset.slot || field.name || field.type)
    const visible = node => node.getClientRects().length && !node.closest('[hidden], [aria-hidden=true]')
    const references = ['aria-labelledby', 'aria-describedby']
    const missingReferences = Array.from(element.querySelectorAll('[aria-labelledby], [aria-describedby]'))
      .filter(visible)
      .flatMap(node => references.flatMap(attribute => {
        const ids = node.getAttribute(attribute)?.trim().split(/\s+/) ?? []
        return ids.filter(id => id && !node.ownerDocument.getElementById(id))
          .map(id => [node.dataset.slot || node.tagName, attribute, id])
      }))
    const actions = 'button, a[href], [role=button], [role=link]'
    const nestedControls = Array.from(element.querySelectorAll(actions + ', input:not([type=hidden]), select, textarea'))
      .filter(visible)
      .flatMap(node => {
        const parent = node.parentElement?.closest(actions)
        return parent ? [[parent.dataset.slot || parent.tagName, node.dataset.slot || node.tagName]] : []
      })
    const invalidClasses = Array.from(element.querySelectorAll('[class*="=>"], [class*="[object Object]"], [class^="function "]'))
      .map(node => [node.dataset.slot || node.tagName, node.getAttribute('class')])
    return { duplicateIds, missingControls, unnamedFields, missingReferences, nestedControls, invalidClasses }
  })
  expect(issues, name).toEqual({
    duplicateIds: [], missingControls: [], unnamedFields: [], missingReferences: [], nestedControls: [], invalidClasses: [],
  })
}

export async function checkMountedGallery(page, name) {
  if (demos.has(name) || name === 'registry-home-cards') await checkAccessibleControls(page, name)
  if (name === 'registry-home-cards') {
    const cards = page.locator('[data-slot=home-cards] [data-preview]')
    expect(await cards.evaluateAll(nodes => nodes.map(node => node.dataset.preview).sort())).toEqual(homeCards)
  }
  if (name.startsWith('block-chart-')) await checkChartCard(page, name.slice('block-'.length))
  if (!galleries[name]) return
  const titles = await page.locator('#app [data-slot=example]').evaluateAll(nodes =>
    nodes.map(node => node.firstElementChild?.textContent.trim()))
  expect(titles, name).toEqual(expect.arrayContaining(galleries[name]))
}

export async function checkGallery(page, name) {
  const cards = page.locator('[data-slot=capture-target] [data-preview]')
  expect(await cards.evaluateAll(nodes => nodes.map(node => node.dataset.preview).sort())).toEqual(previews[name])
  await expect(page.locator('button button')).toHaveCount(0)
  const size = page.viewportSize()
  try {
    for (const width of [1280, 375]) {
      await page.setViewportSize({ width, height: 860 })
      const overflow = await cards.evaluateAll(nodes => nodes
        .filter(node => node.scrollWidth > node.clientWidth + 2)
        .map(node => node.dataset.preview))
      expect(overflow, name + ' at ' + width + 'px').toEqual([])
    }
  } finally {
    if (size) await page.setViewportSize(size)
  }
}
