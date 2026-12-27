import assert from 'node:assert/strict'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'

import { chromium, expect } from '@playwright/test'
import express from 'express'

const site = '/shadcn'
const root = fileURLToPath(new URL('../dist/static/', import.meta.url))
const server = express().use(site, express.static(root)).listen(0, '127.0.0.1')
await once(server, 'listening')
const origin = `http://127.0.0.1:${server.address().port}`
let browser
try {
  browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', response => {
    if (response.url().startsWith(origin + '/') && response.status() >= 400) {
      errors.push(`${response.status()} ${response.url()}`)
    }
  })
  await page.route(url => url.origin !== origin, route =>
    route.request().resourceType() === 'image'
      ? route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg"/>' })
      : route.abort(),
  )

  // SSR paths and links created by a resumed interaction must stay under the same base.
  const checkPaths = async () => {
    const paths = await page.locator('[href], [src], [action]').evaluateAll(elements =>
      elements.flatMap(element => ['href', 'src', 'action'].map(key => element.getAttribute(key))),
    )
    for (const value of paths) {
      if (!value?.startsWith('/') || value.startsWith('//')) continue
      assert.ok(value.startsWith(site + '/') && !value.startsWith(site + site + '/'), value)
    }
  }

  await page.goto(origin + site + '/')
  await checkPaths()
  await page.getByRole('button', { name: 'Toggle menu' }).click()
  const menu = page.getByRole('dialog', { name: 'Menu' })
  await expect(menu).toBeVisible()
  await checkPaths()
  await menu.getByRole('link', { name: 'Installation' }).click()
  await expect(page).toHaveURL(origin + site + '/docs/installation/')
  await expect(page.locator('h1').first()).toHaveText('Installation')

  await page.setViewportSize({ width: 1280, height: 844 })
  await page.getByRole('button', { name: 'Search documentation...' }).click()
  await expect(page.getByRole('dialog', { name: 'Search documentation...' })).toBeVisible()
  await checkPaths()
  await page.locator('#site-search-input').fill('tasks')
  await page.getByRole('link', { name: /Tasks/ }).click()
  await expect(page).toHaveURL(origin + site + '/examples/tasks/')
  await expect(page.getByPlaceholder('Filter tasks...')).toBeVisible()
  await checkPaths()
  assert.deepEqual(errors, [])
  console.log('Verified static navigation, search and assets under ' + site + '/')
} finally {
  await browser?.close()
  server.close()
}
