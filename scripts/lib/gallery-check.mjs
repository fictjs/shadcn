import { readFileSync } from 'node:fs'
import { URL } from 'node:url'
import { expect } from '@playwright/test'

const { galleries, previews } = JSON.parse(readFileSync(new URL('../../test/fixtures/react-registry.json', import.meta.url), 'utf8'))

export async function checkMountedGallery(page, name) {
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
