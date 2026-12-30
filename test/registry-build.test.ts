import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { afterEach, beforeEach, expect, it } from 'vitest'

import { buildRegistry, registryItemSchema, registrySchema } from '../packages/registry/src'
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
