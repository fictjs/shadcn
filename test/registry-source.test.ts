import { mkdir, mkdtemp, readdir, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import {
  inspectRegistry, validateRegistry, loadRegistry, loadRegistryItem, RegistryErrorCode,
  RegistryItemNotFoundError, RegistryLocalFileError, RegistryParseError, RegistryValidationError,
} from '../packages/registry/src'
import { main } from '../src/cli/main'

let cwd: string
const root = { name: 'shop', homepage: 'https://example.org' }
const card = {
  name: 'cards/news', type: 'registry:ui', registryDependencies: ['button', '@team/field'],
  files: [{ type: 'registry:ui', path: 'news.tsx' }],
}
async function put(file: string, content: string | object) {
  const target = path.join(cwd, file)
  await mkdir(path.dirname(target), { recursive: true })
  await writeFile(target, typeof content === 'string' ? content : JSON.stringify(content))
}
beforeEach(async () => { cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-registry-')) })
afterEach(async () => {
  vi.restoreAllMocks()
  await rm(cwd, { recursive: true, force: true })
})

it('reads each source relative to its chunk and reports the full tree without emitting output', async () => {
  await put('registry.json', { ...root, include: ['components/registry.json'] })
  await put('components/registry.json', { include: ['ui/registry.json'] })
  await put('components/ui/registry.json', { items: [card] })
  await put('components/ui/news.tsx', 'export const News = 1')
  const { report, registry } = await inspectRegistry({ cwd })
  expect(report).toMatchObject({ valid: true, registryFiles: 3, items: 1, diagnostics: [] })
  expect(registry.items[0].files).toEqual([{
    type: 'registry:ui', path: 'components/ui/news.tsx', content: 'export const News = 1',
  }])
  const output = vi.spyOn(console, 'log').mockImplementation(() => {})
  await main(['node', 'fictcn', 'registry', 'validate', '--json', '-c', cwd])
  expect(JSON.parse(output.mock.calls[0][0])).toEqual(report)
  expect((await readdir(cwd)).sort()).toEqual(['components', 'registry.json'])
})

it('preserves project-relative paths for single-file registry roots and accepts empty registries', async () => {
  await put('examples/registry.json', { ...root, items: [card] })
  await put('news.tsx', 'export const News = 1')
  const result = await inspectRegistry({ cwd, registryFile: 'examples/registry.json' })
  expect(result.report.valid).toBe(true)
  expect(result.registry.items[0].files?.[0].path).toBe('news.tsx')
  await put('registry.json', { ...root, items: [] })
  expect(await validateRegistry({ cwd })).toMatchObject({ valid: true, items: 0 })
})

it('collects invalid items, missing files, unsafe paths and independent cycles in a single report', async () => {
  await put('registry.json', {
    include: ['broken/registry.json', 'registry.json', 'missing/registry.json', 'parts/registry.json', '../registry.json'],
    items: [{ name: 'a', type: 'registry:item', registryDependencies: ['b'] }],
  })
  await put('broken/registry.json', '{')
  await put('parts/registry.json', { items: [
    { name: 'b', type: 'registry:item', registryDependencies: ['a'] },
    card, card,
    { name: 'bad', type: 'registry:ui', dependencies: ['--help'], files: [{ type: 'registry:file', path: 'x', target: '../x' }] },
    { name: 'invalid', type: 'registry:invalid' },
    { ...card, name: 'escape', files: [{ type: 'registry:ui', path: 'https://example.org/remote' }] },
    { ...card, name: '../item' },
  ] })
  const report = await validateRegistry({ cwd })
  expect(report.valid).toBe(false)
  const messages = report.diagnostics.map(issue => issue.message).join(' ')
  for (const text of ['name', 'homepage', 'Duplicate', 'Circular registry include', 'Circular registry dependency',
    'Invalid registry package', 'local relative path', 'cannot traverse', 'news.tsx', 'type', 'reserved']) {
    expect(messages).toContain(text)
  }
  await expect(main(['node', 'fictcn', '-c', cwd, 'registry', 'validate'])).rejects.toThrow(/news\.tsx/)
})

it.skipIf(process.platform === 'win32')('keeps included and referenced files inside the source root', async () => {
  await symlink(tmpdir(), path.join(cwd, 'outside'))
  await put('registry.json', { ...root, include: ['outside/registry.json'], items: [
    { ...card, files: [{ type: 'registry:ui', path: 'outside/file.tsx' }] },
  ] })
  const result = await validateRegistry({ cwd })
  expect(result.diagnostics.filter(issue => issue.message.includes('escapes project root'))).toHaveLength(2)
})

it('loads a source-free catalog and reads only the selected item in an included registry', async () => {
  await put('r/registry.json', { ...root, version: 'draft', include: ['kit/registry.json'] })
  const options = { cwd, registryFile: 'r/registry.json' }
  await put('r/kit/registry.json', { items: [card, {
    name: 'about', type: 'registry:item',
    files: [{ path: 'about.md', type: 'registry:file', target: 'about.md', content: 'inline' }],
  }] })
  const catalog = await loadRegistry(options)
  expect(catalog.include).toBeUndefined()
  expect(catalog.version).toBe('draft')
  expect(catalog.items.map(item => item.files?.[0].path)).toEqual(['kit/news.tsx', 'kit/about.md'])
  expect(JSON.stringify(catalog)).not.toContain('inline')
  expect((await loadRegistryItem('about', options)).files?.[0].content).toBe('inline')
  await expect(loadRegistryItem('cards/news', options)).rejects.toBeInstanceOf(RegistryLocalFileError)
  await put('r/kit/news.tsx', 'hello world')
  const detail = await loadRegistryItem('cards/news', options)
  expect(detail.$schema).toContain('registry-item.json')
  expect(detail.files?.[0]).toMatchObject({ path: 'kit/news.tsx', content: 'hello world' })
  await expect(loadRegistryItem('missing', options)).rejects.toBeInstanceOf(RegistryItemNotFoundError)
  await expect(loadRegistryItem('missing', options)).rejects.toMatchObject({ code: RegistryErrorCode.NOT_FOUND })
})

it('distinguishes unreadable files, malformed JSON and invalid registries in the loader API', async () => {
  await expect(loadRegistry({ cwd })).rejects.toBeInstanceOf(RegistryLocalFileError)
  await put('registry.json', '{')
  await expect(loadRegistry({ cwd })).rejects.toBeInstanceOf(RegistryParseError)
  await put('registry.json', { ...root, items: [card, card] })
  await expect(loadRegistry({ cwd })).rejects.toBeInstanceOf(RegistryValidationError)
})

it.skipIf(process.platform === 'win32')('rejects a chunk symlink reaching outside that chunk', async () => {
  await put('registry.json', { ...root, include: ['ui/registry.json'] })
  await put('ui/registry.json', { items: [card] })
  await put('secret', 'private')
  await symlink(path.join(cwd, 'secret'), path.join(cwd, 'ui/news.tsx'))
  await expect(loadRegistryItem(card.name, { cwd })).rejects.toThrow('escapes project root')
  await expect(loadRegistry({ cwd })).rejects.toThrow('escapes project root')
})
