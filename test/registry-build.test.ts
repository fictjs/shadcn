import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { afterEach, beforeEach, expect, it } from 'vitest'

import { buildRegistry, registryIndexSchema, registryItemSchema, registrySchema } from '../packages/registry/src'
import { runAdd, runDiff, runUpdate, runView, searchRegistry } from '../src'
import { main } from '../src/cli/main'

let cwd: string
const root = { name: 'shop', homepage: 'https://example.org' }
async function put(name: string, content: string | object) {
  const file = path.join(cwd, name)
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, typeof content === 'string' ? content : JSON.stringify(content))
}
const read = (file: string) => readFile(path.join(cwd, file), 'utf8')
beforeEach(async () => { cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-build-')) })
afterEach(async () => { await rm(cwd, { recursive: true, force: true }) })

it.each(['index', 'registry'])('builds and consumes nested manifests through %s.json', async index => {
  await put('registry.json', { ...root, include: ['ui/registry.json'], items: [{
    name: 'addons/news', title: 'Editorial dashboard', type: 'registry:item', registryDependencies: ['title'],
    files: [{ type: 'registry:file', path: 'source.ts', target: '@lib/news.ts' }],
  }] })
  await put('source.ts', 'export const edition = 1')
  await put('ui/registry.json', { items: [{
    name: 'title', type: 'registry:ui', files: [{ type: 'registry:ui', path: 'title.tsx' }],
  }] })
  await put('ui/title.tsx', 'export const Title = () => <h1>News</h1>')
  const args = ['node', 'fictcn', '-c', cwd, 'registry', 'build', '--output', 'out']
  await main([...args, '--dry-run'])
  expect(await readdir(cwd)).not.toContain('out')
  await main(args)
  const catalog = registrySchema.parse(JSON.parse(await read('out/registry.json')))
  expect(catalog.include).toBeUndefined()
  expect(catalog.items[1].files).toEqual([{ path: 'ui/title.tsx', type: 'registry:ui' }])
  const manifest = registryItemSchema.parse(JSON.parse(await read('out/addons/news.json')))
  expect(manifest.files?.[0].content).toBe('export const edition = 1')
  const project = path.join(cwd, 'consumer')
  const registry = pathToFileURL(path.join(cwd, 'out', index + '.json')).href
  await put('consumer/package.json', '{}')
  await put('consumer/fictcn.json', { registry, libDir: 'src/helpers' })
  const search = await searchRegistry('editorial', { cwd: project })
  expect(search.items).toMatchObject([{ name: 'addons/news', title: 'Editorial dashboard' }])
  const items = ['addons/news']
  const view = await runView({ cwd: project, items, dependencies: true })
  expect(view.map(item => item.name)).toEqual(['title', 'addons/news'])
  await runAdd({ cwd: project, components: items, skipInstall: true })
  expect(await read('consumer/src/components/ui/title.tsx')).toContain('<h1>News</h1>')
  expect(await read('consumer/src/helpers/news.ts')).toContain('edition = 1')
  expect((await runDiff({ cwd: project })).changed).toEqual([])
  await put('source.ts', 'export const edition = 2')
  await main(['node', 'fictcn', 'build', 'registry.json', '-c', cwd, '-o', 'out'])
  expect((await runDiff({ cwd: project })).changed).toEqual(items)
  await runUpdate({ cwd: project, skipInstall: true })
  expect(await read('consumer/src/helpers/news.ts')).toContain('edition = 2')
})

it('follows explicit manifests even when an index contains enough metadata to look like a bundle', async () => {
  const item = {
    name: 'gallery', type: 'registry:item', registryDependencies: ['card'],
    manifest: 'examples/gallery.json',
  }
  await put('package.json', {})
  await put('index.json', [item])
  await put(item.manifest, {
    ...item, dependencies: ['clsx'],
    files: [{ type: 'registry:ui', path: 'gallery.tsx', content: 'export const Gallery = () => <section />' }],
  })
  const registry = pathToFileURL(path.join(cwd, 'index.json')).href
  const [view] = await runView({ cwd, registry, items: [item.name] })
  expect(view.dependencies).toContain('clsx')
  expect(view.registryDependencies).toEqual(['card'])
  expect(view.files[0].content).toContain('export const Gallery')
})

it('emits portable font and dependency metadata without replacing the install manifests', async () => {
  await put('package.json', {})
  const { font } = (await runView({ cwd, items: ['font-inter'] }))[0]
  const items = [
    { name: 'edition-font', type: 'registry:font', font, docs: 'Local typography.' },
    {
      name: 'editorial', type: 'registry:item', registryDependencies: ['edition-font'],
      files: [{ type: 'registry:lib', path: 'edition.ts', content: 'export const edition = 1' }],
    },
  ]
  await put('registry.json', { ...root, items })
  await buildRegistry({ cwd })
  const index = registryIndexSchema.parse(JSON.parse(await read('public/r/index.json')))
  expect(index).toMatchObject([
    { font, manifest: 'edition-font.json' },
    { registryDependencies: ['edition-font'], manifest: 'editorial.json' },
  ])
  expect(index.every(entry => !entry.files)).toBe(true)
  const registry = pathToFileURL(path.join(cwd, 'public/r/index.json')).href
  const [face, edition] = await runView({ cwd, registry, items: ['editorial'], dependencies: true })
  expect(face).toMatchObject({ font, docs: 'Local typography.' })
  expect(edition.files[0].content).toContain('export const edition = 1')
})

it('checks every output path and source before the first write', async () => {
  const original = { ...root, items: [{ name: 'first', type: 'registry:lib' }] }
  await put('registry.json', original)
  await expect(buildRegistry({ cwd, outputDir: '.' })).rejects.toThrow('would replace a source')
  await expect(buildRegistry({ cwd, outputDir: '../outside' })).rejects.toThrow('escapes project root')
  expect(JSON.parse(await read('registry.json'))).toEqual(original)
  expect(await readdir(cwd)).toEqual(['registry.json'])
  await put('registry.json', { ...root, items: [...original.items, { name: 'first.json/child', type: 'registry:lib' }] })
  await expect(buildRegistry({ cwd })).rejects.toThrow('also an output directory')
  expect(await readdir(cwd)).toEqual(['registry.json'])
})

it('accepts an individual manifest and installs missing built-in dependencies offline', async () => {
  await put('package.json', '{}')
  const registry = pathToFileURL(path.join(cwd, 'news.json')).href
  await put('fictcn.json', { registry })
  const item = {
    name: 'news', type: 'registry:ui', registryDependencies: ['button'],
    files: [{ type: 'registry:ui', path: 'news.tsx', content: 'export const News = () => <p>News</p>' }],
  }
  await put('news.json', item)
  const result = await runAdd({ cwd, components: ['news'], skipInstall: true })
  expect(result.added).toEqual(expect.arrayContaining(['button', 'news']))
  const lock = JSON.parse(await read('fictcn.lock.json'))
  expect(lock.components.button.source).toBe('builtin')
  expect(lock.components.news.source).toBe(registry)
  expect((await runDiff({ cwd })).changed).toEqual([])
  await put('news.json', { ...item, registryDependencies: ['https://example.invalid/chart.json'] })
  await expect(runView({ cwd, items: ['news'] })).rejects.toThrow('Unknown registry dependency')
})

it('prefers local replacements to builtins in an extended registry', async () => {
  await put('package.json', '{}')
  const registry = pathToFileURL(path.join(cwd, 'registry.json')).href
  await put('registry.json', { ...root, items: ['badge', 'button'].map(name => ({
    name, type: 'registry:ui', registryDependencies: name === 'badge' ? ['button'] : [],
    files: [{ type: 'registry:ui', path: name + '.tsx', content: 'export const local = true' }],
  })) })
  const items = await runView({ cwd, registry, items: ['badge'], dependencies: true })
  expect(items.map(item => item.name)).toEqual(['button', 'badge'])
  expect(items[0].files[0].content).toContain('export const local = true')
})

it('resolves dependency-only bundles across item types, including new block and theme dependencies', async () => {
  await put('package.json', '{}')
  const registry = pathToFileURL(path.join(cwd, 'public/r')).href
  await put('fictcn.json', { registry })
  const kit = { name: 'kit', type: 'registry:item', registryDependencies: ['checkout', 'brand'] }
  const checkout = {
    name: 'checkout', type: 'registry:block', registryDependencies: ['button'],
    files: [{ path: 'checkout.tsx', type: 'registry:component', content: 'export const checkout = true' }],
  }
  const theme = {
    name: 'brand', type: 'registry:theme',
    files: [{ path: 'brand.css', type: 'registry:style', content: '.brand { color: teal; }' }],
  }
  const items = [kit, checkout, theme]
  await put('registry.json', { ...root, items })
  await buildRegistry({ cwd })
  const view = await runView({ cwd, items: ['kit'], dependencies: true })
  expect(view.map(item => item.name)).toEqual(['button', 'checkout', 'brand', 'kit'])
  expect(view.at(-1)).toMatchObject({ files: [], type: 'registry:item' })
  await runAdd({ cwd, components: ['kit'], skipInstall: true })
  expect(await read('src/styles/globals.css')).toContain('@import "./themes/brand.css";')
  expect((await runDiff({ cwd })).changed).toEqual([])
  const lock = JSON.parse(await read('fictcn.lock.json'))
  expect(lock.components.kit.files).toEqual({})
  expect(lock.blocks.checkout).toBeDefined()
  expect(lock.themes.brand).toBeDefined()
})

it('resolves private dependencies and base fonts while only listing public entries', async () => {
  const base = {
    name: 'journal', type: 'registry:base', config: { style: 'radix-nova', rtl: true }, extends: 'none',
    cssVars: { light: { 'brand': '#010101' } }, registryDependencies: ['font-inter', 'shared'],
    author: 'Studio', categories: ['brand'], docs: 'Use with a heading.', meta: { feature: true },
  }
  await put('registry.json', { ...root, items: [base, {
    name: 'shared', type: 'registry:internal',
    files: [{ path: 'lib.ts', type: 'registry:lib', content: 'export const brand = true' }],
  }, {
    name: 'type-only', type: 'registry:base', registryDependencies: ['font-heading-lora'],
  }] })
  await buildRegistry({ cwd })
  const registry = pathToFileURL(path.join(cwd, 'public/r/index.json')).href
  await put('package.json', {})
  await put('fictcn.json', { registry, style: 'vega' })
  for (const type of ['registry:base', undefined]) {
    const { items } = await searchRegistry('', { cwd, type })
    expect(items.map(item => item.name)).toEqual(['journal', 'type-only'])
  }
  const items = ['journal', 'type-only']
  const result = await runView({ cwd, items, dependencies: true })
  expect(result.map(item => item.type)).toEqual(['registry:font', 'registry:internal', 'registry:base', 'registry:font', 'registry:base'])
  const { cssVars, ...metadata } = base
  expect(result[2]).toMatchObject(metadata)
  expect(result[2].files[0].content).toContain(cssVars.light.brand)
  expect(result[4].files).toEqual([])
  await runAdd({ cwd, components: items, skipInstall: true })
  expect(await read('src/lib/lib.ts')).toContain('brand = true')
  expect(await read('src/styles/globals.css')).toContain('font-inter.css')
  expect(await read('src/styles/globals.css')).toContain('font-heading-lora.css')
  // Base config is descriptive. Consuming it must not change the project's aliases or selected preset.
  expect(JSON.parse(await read('fictcn.json'))).toEqual({ registry, style: 'vega' })
  expect((await runDiff({ cwd })).changed).toEqual([])
})

it.each(['index.json', 'fict/registry.json', 'fict/index.json'])(
  'uses the Fict website %s for components, fonts, nested blocks and examples', async file => {
    const registry = pathToFileURL(path.resolve('apps/v4/public/r', file)).href
    const items = ['button-group-example', 'auth/login-form', 'font-inter', 'theme-slate', 'chart-area-default']
    const manifests = await runView({ cwd, registry, items, dependencies: true })
    expect(manifests).toEqual(await runView({ cwd, items, dependencies: true }))
    await put('package.json', {})
    await put('fictcn.json', { registry })
    await runAdd({ cwd, components: items, skipInstall: true })
    expect((await runDiff({ cwd })).changed).toEqual([])
  },
)

it.each(['../item.json', 'file:///tmp/item.json', 'https://elsewhere.example/item.json', 'lib/wrong.json'])(
  'refuses a mismatched or non-local manifest pointer %s', async manifest => {
    const registry = pathToFileURL(path.join(cwd, 'index.json')).href
    await put('index.json', [{ name: 'item', type: 'registry:ui', manifest }])
    await expect(runView({ cwd, registry, items: ['item'] })).rejects.toThrow('Invalid registry manifest path')
  },
)
