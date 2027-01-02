import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium, expect } from '@playwright/test'
import express from 'express'
import { staticReferences } from './static-references.mjs'

const site = '/shadcn'
const root = fileURLToPath(new URL('../dist/static/', import.meta.url))

const files = new Set(
  readdirSync(root, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => path.relative(root, path.join(entry.parentPath, entry.name)).split(path.sep).join('/')),
)

function checkTarget(value, source) {
  if (!value?.startsWith('/') || value.startsWith('//')) return
  const pathname = decodeURIComponent(new URL(value, 'https://fictjs.github.io').pathname)
  assert.ok(pathname.startsWith(site + '/') && !pathname.startsWith(site + site + '/'), `${source}: ${value}`)
  const relative = pathname.slice(site.length + 1)
  assert.ok(files.has(relative) || files.has(path.posix.join(relative, 'index.html')), `${source}: missing ${value}`)
}

const documents = new Map()
const expectedPreviews = new Set()
for (const file of files) {
  if (!file.endsWith('.html')) continue
  const html = readFileSync(path.join(root, file), 'utf8')
  const { paths, ids, previews } = staticReferences(html)
  for (const target of paths) checkTarget(target, file)
  for (const name of previews) {
    assert.ok(ids.has('example-' + name), `${file}: missing anchor for ${name}`)
    expectedPreviews.add('example-' + name)
  }
  documents.set(file, ids)
}

const canonical = new Set()
for (const file of files) {
  if (!file.endsWith('/index.html') && file !== 'index.html' || file.startsWith('preview/')) continue
  const page = readFileSync(path.join(root, file), 'utf8')
  if (page.includes('data-preview-item=')) {
    assert.ok(page.includes('<meta name="robots" content="noindex">'), file)
    continue
  }
  const url = page.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
  assert.ok(url, 'Missing canonical link in ' + file)
  assert.equal(new URL(url).origin, 'https://fictjs.github.io')
  checkTarget(new URL(url).pathname, file)
  const image = page.match(/<meta property="og:image" content="([^"]+)"/)?.[1]
  const pathname = new URL(url).pathname.slice(site.length)
  assert.equal(image, 'https://fictjs.github.io/shadcn/og' + (pathname === '/' ? '/index' : pathname) + '.png', file)
  assert.ok(page.includes('name="twitter:image" content="' + image + '"'), file)
  checkTarget(new URL(image).pathname, file)
  canonical.add(url)
}
const sitemap = readFileSync(path.join(root, 'sitemap.xml'), 'utf8')
const listed = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1])
assert.deepEqual(listed.sort(), [...canonical].sort(), 'Sitemap does not match exported documents')
assert.ok(readFileSync(path.join(root, 'robots.txt'), 'utf8').includes('https://fictjs.github.io/shadcn/sitemap.xml'))
const feed = readFileSync(path.join(root, 'rss.xml'), 'utf8')
for (const version of ['0.7.1', '0.7.0', '0.6.0']) {
  assert.ok(feed.includes('Fict shadcn ' + version), 'Missing RSS release ' + version)
}
assert.ok(!feed.includes('Unreleased'))
console.log(`Verified ${canonical.size} canonical pages and the RSS feed`)

const presets = JSON.parse(readFileSync(path.join(root, 'r/config.json'), 'utf8')).presets
for (const { name } of presets) {
  const base = path.join(root, 'r/presets', name)
  const item = JSON.parse(readFileSync(base + '.json', 'utf8'))
  assert.equal(item.type, 'registry:base')
  assert.equal(item.config.style, name)
  assert.ok(readFileSync(base + '.md', 'utf8').includes('fictcn init --preset ' + item.meta.preset))
  for (const dep of item.registryDependencies) checkTarget(site + '/r/fict/' + dep + '.json', name)
}

const guideIndex = readFileSync(path.join(root, 'llms.txt'), 'utf8')
for (const [, target] of guideIndex.matchAll(/\]\(https:\/\/fictjs\.github\.io(\/shadcn\/[^)]+)\)/g)) {
  checkTarget(target, 'llms.txt')
}
assert.ok(files.has('llms-full.txt'), 'Missing complete Markdown reference')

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
    const paths = await page.locator('[href], [src], [action], [formaction]').evaluateAll(elements =>
      elements.flatMap(element => ['href', 'src', 'action', 'formaction'].map(key => element.getAttribute(key))),
    )
    for (const value of paths) checkTarget(value, page.url())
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
  await expect(page.locator('#site-search-input')).toBeFocused()
  await expect(page.locator('.site-search-result')).toHaveCount(10)
  // The dialog only materializes the top matches. Check the whole index,
  // including every preview, block and chart anchor, against exported HTML.
  const entries = await (await page.request.get(origin + site + '/api/search.json')).json()
  const results = entries.map(({ href }) => new URL(site + href, origin))
  const previews = new Set()
  for (const { pathname, hash } of results) {
    const file = path.posix.join(pathname.slice(site.length + 1), 'index.html')
    assert.ok(documents.has(file), pathname)
    if (hash) assert.ok(documents.get(file).has(hash.slice(1)), pathname + hash)
    if (hash.startsWith('#example-')) {
      const id = hash.slice(1)
      assert.ok(documents.get(file).has(id), pathname + hash)
      assert.ok(!previews.has(id), `Duplicate example in search: ${id}`)
      previews.add(id)
    }
  }
  assert.ok(previews.size > 0, 'No component examples in search')
  assert.deepEqual(previews, expectedPreviews)
  for (const id of previews) {
    await page.locator('#site-search-input').fill(id.slice('example-'.length))
    await expect(page.locator('.site-search-result[href$="#' + id + '"]')).toHaveCount(1)
  }
  await page.locator('#site-search-input').fill('tasks')
  await page.getByRole('link', { name: /Tasks/ }).click()
  await expect(page).toHaveURL(origin + site + '/examples/tasks/')
  await expect(page.getByPlaceholder('Filter tasks...')).toBeVisible()
  await checkPaths()
  await page.goto(origin + site + '/examples/cards/')
  const cards = page.locator('.home-cards-frame')
  await expect(cards).toHaveAttribute('src', site + '/preview/index.html?item=home-cards&layout=block')
  await expect(cards.contentFrame().locator('#preview')).toHaveAttribute('data-ready', 'home-cards')
  await checkPaths()
  await page.goto(origin + site + '/examples/')
  const catalog = page.locator('.pill-grid .pill-item')
  await expect(catalog).toHaveCount(previews.size)
  const catalogTargets = await catalog.evaluateAll(links => links.map(link => link.pathname + link.hash))
  const searchTargets = results.filter(link => link.hash.startsWith('#example-')).map(link => link.pathname + link.hash)
  assert.deepEqual(catalogTargets.sort(), searchTargets.sort())
  await page.getByLabel('Filter examples').fill('button-group-demo')
  await page.getByRole('link', { name: /button-group-demo/ }).click()
  await expect(page).toHaveURL(origin + site + '/docs/components/fict/button-group/#example-button-group-demo')
  await expect(page.locator('#example-button-group-demo')).toBeInViewport()
  const live = page.locator('#example-button-group-example iframe')
  await live.scrollIntoViewIfNeeded()
  await expect(live).toHaveAttribute('src', site + '/preview/index.html?item=button-group-example&layout=demo')
  await expect(live.contentFrame().getByRole('button', { name: 'Voice mode' })).toBeVisible()
  await checkPaths()
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto(origin + site + '/create/?preset=sera&rtl=true&item=button')
  await page.getByRole('group', { name: 'Workspace panels' }).getByRole('button', { name: 'Design' }).click()
  const downloading = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Registry JSON' }).click()
  const download = await downloading
  assert.equal(download.suggestedFilename(), 'fict-sera.json')
  const item = JSON.parse(readFileSync(await download.path(), 'utf8'))
  assert.equal(item.config.rtl, true)
  assert.equal(item.meta.preset, 'b4xFeBLg4O')
  await checkPaths()
  await page.setViewportSize({ width: 1280, height: 844 })
  await page.goto(origin + site + '/typeset/?item=notes&body=inter')
  await checkPaths()
  const specimen = page.frameLocator('iframe[title="Typeset preview"]').locator('#specimen')
  await expect(specimen).toHaveClass('typeset typeset-notes')
  await expect(specimen).toHaveCSS('font-family', /Inter Variable/)
  await page.getByRole('button', { name: 'Get code' }).click()
  await expect(page.locator('[download="typeset.css"]')).toHaveAttribute('href', site + '/typeset.css')
  await checkPaths()
  for (const [route, item] of [
    ['examples/fict/button-group-example', 'button-group-example'],
    ['view/fict-mira/button', 'button'],
    ['preview/fict/tables/users-table', 'tables/users-table'],
  ]) {
    await page.goto(origin + site + '/' + route + '/')
    await expect(page.locator('#preview')).toHaveAttribute('data-ready', item)
    await checkPaths()
  }
  await page.goto(origin + site + '/examples/fict/navigation-menu-demo/')
  await page.getByRole('button', { name: 'Getting started' }).press('Enter')
  const installation = page.getByRole('link', { name: /Installation/ })
  await installation.focus()
  await expect(installation).toHaveAttribute('href', site + '/docs/installation')
  await installation.press('Enter')
  await expect(page).toHaveURL(origin + site + '/docs/installation/')
  await page.goto(origin + site + '/preview/typeset/chat/?body=inter')
  await expect(page.locator('#specimen')).toHaveClass('typeset typeset-chat')
  await checkPaths()
  console.log(`Verified ${results.length} search results and ${previews.size} component preview links`)
  assert.deepEqual(errors, [])
  console.log('Verified static navigation, search and assets under ' + site + '/')
} finally {
  await browser?.close()
  server.close()
}
