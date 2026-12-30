import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { projectRegistry } from '../src/mcp/registry'

let cwd: string
const put = (name: string, value: unknown) => writeFile(path.join(cwd, name), JSON.stringify(value))

beforeEach(async () => {
  cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-mcp-'))
  await put('package.json', {})
})
afterEach(async () => { await rm(cwd, { force: true, recursive: true }) })

it('provides the offline tools without creating project files', async () => {
  const registry = await projectRegistry(cwd)
  expect(registry.info.initialized).toBe(false)
  expect((await registry.search({ query: 'btton', types: ['ui'], limit: 1 })).items[0].name).toBe('@fict/button')
  const example = (await registry.examples({ query: 'button-demo' })).items[0]
  expect(example.files[0].content).toContain('<Button')
  expect(registry.command(['@shadcn/button', 'calendar'])).toMatch(/ add @shadcn\/button calendar$/)
  expect(await readdir(cwd)).toEqual(['package.json'])
})

it('exposes names only, uses the configured layout, and reports unavailable sources during broad searches', async () => {
  const url = pathToFileURL(cwd).href + '/{name}.json'
  await put('fictcn.json', {
    componentsDir: 'src/ui',
    registries: { '@team': url, '@private': { url: url.replace('{name}', 'private-{name}'), headers: { example: 'hidden' } } },
  })
  await put('registry.json', { items: [{ name: 'edit', type: 'registry:ui', title: 'Multiline editor' }] })
  await put('edit.json', { name: 'edit', type: 'registry:ui', files: [
    { path: 'ui/edit.tsx', type: 'registry:ui', content: 'export const Edit = () => <textarea />' },
  ] })
  const registry = await projectRegistry(cwd)
  expect(registry.info.registries).toEqual(['@fict', '@team', '@private'])
  const result = await registry.search({ query: 'multiline editor', types: ['ui'] })
  expect(result.items[0].name).toBe('@team/edit')
  expect(result.skipped).toEqual(['@private'])
  const data = JSON.stringify({ info: registry.info, result })
  expect(data).not.toContain('hidden')
  expect(data).not.toContain(cwd)
  const view = await registry.view(['@team/edit'])
  expect(view[0].files[0].path).toBe('src/ui/edit.tsx')
  await expect(registry.search({ registries: ['@private'] })).rejects.toThrow()
  await expect(registry.search({ registries: ['https://example.net'] })).rejects.toThrow()
})

it.each(['https://example.org', './foo.json', 'package.json', '@team/../file', 'button;echo', '--force', '@unknown/card'])(
  'rejects file, unconfigured or unsafe item input %s', async name => {
    const registry = await projectRegistry(cwd)
    expect(() => registry.command([name])).toThrow()
    await expect(registry.view([name])).rejects.toThrow()
  },
)
