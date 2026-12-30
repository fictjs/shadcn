import { readFileSync } from 'node:fs'
import { URL } from 'node:url'
import { expect } from '@playwright/test'

const { galleries, previews, homeCards } = JSON.parse(readFileSync(new URL('../../test/fixtures/react-registry.json', import.meta.url), 'utf8'))

const catalog = JSON.parse(readFileSync(new URL('../../apps/v4/registry/create-items.json', import.meta.url), 'utf8'))
const demos = new Set([
  ...catalog.example,
  ...[...catalog.block, ...catalog.chart].map(name => 'block-' + name.replaceAll('/', '-')),
])

async function checkAccessibleControls(page, name) {
  const root = page.locator('#app')
  await expect(root.getByRole('button', { name: '', exact: true }), name).toHaveCount(0)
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
