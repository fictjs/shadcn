import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, beforeEach, expect, it } from 'vitest'
import {
  addRegistryItems, getRegistries, getRegistriesConfig, getRegistriesIndex, getRegistry,
  getRegistryItems, resolveRegistryItems, searchRegistries,
  RegistryForbiddenError, RegistryInvalidNamespaceError, RegistryItemNotFoundError, RegistryParseError,
  RegistryMissingEnvironmentVariablesError, RegistryNotConfiguredError,
} from '../src/registry-api'
import { runDiff, runView } from '../src'
import * as cli from '../src'

it('exposes the same public queries and installation operations at the CLI root', () => {
  const methods = {
    getRegistries, getRegistriesConfig, getRegistriesIndex, getRegistry,
    getRegistryItems, resolveRegistryItems, addRegistryItems, searchRegistries,
  }
  for (const name of Object.keys(methods) as Array<keyof typeof methods>) {
    expect(cli[name]).toBe(methods[name])
  }
})

let cwd: string
const read = (file: string) => readFile(path.join(cwd, file), 'utf8')
const put = (file: string, value: object) => writeFile(path.join(cwd, file), JSON.stringify(value))
beforeEach(async () => {
  cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-registry-api-'))
  await put('package.json', {})
})
afterEach(async () => { await rm(cwd, { recursive: true, force: true }) })

it('reads local, public and registered catalogs without writing or contacting the public directory', async () => {
  const directory = await getRegistries()
  expect(directory[0].name).toBe('@fict')
  const index = await getRegistriesIndex()
  expect(index['@fict']).toBe(directory[0].url)
  directory[0].url = 'changed'
  expect(await getRegistriesIndex()).toEqual(index)
  const url = pathToFileURL(path.resolve('apps/v4/public/r/fict')).href + '/{name}.json'
  const registries = { '@custom': url }
  await put('package.json', { registries })
  expect((await getRegistriesConfig(cwd)).registries).toMatchObject(registries)
  const catalog = await getRegistry('@fict', { cwd })
  const remote = await getRegistry('@custom/registry', { cwd })
  expect(catalog.items.length).toBeGreaterThan(1000)
  const sorted = (item: typeof catalog) => item.items.map(entry => entry.name + ':' + entry.type).sort()
  expect(sorted(catalog)).toEqual(sorted(remote))
  // The lightweight directory index omits npm dependencies and file targets.
  // Consumers asking for a catalog need those fields for offline planning.
  const local = new Map(catalog.items.map(item => [item.name, item]))
  expect(local.get('navigation-menu')?.dependencies).toContain('@fictjs/floating-ui-dom')
  for (const item of remote.items) {
    expect(local.get(item.name)).toMatchObject(item)
    expect(local.get(item.name)?.files?.every(file => !Object.hasOwn(file, 'content'))).toBe(true)
  }
  local.get('navigation-menu')!.dependencies!.length = 0
  const next = await getRegistry('@fict', { cwd })
  expect(next.items.find(item => item.name === 'navigation-menu')?.dependencies).toContain('@fictjs/floating-ui-dom')
  expect((await searchRegistries([], { cwd, query: 'btton', types: ['ui'], limit: 1 })).items[0])
    .toMatchObject({ registry: '@custom', name: 'button', addCommandArgument: '@custom/button' })
  const source = pathToFileURL(path.resolve('apps/v4/public/r/index.json')).href
  const [item] = (await searchRegistries([source], { cwd, query: 'button', limit: 1 })).items
  expect(item.addCommandArgument).toMatch(/\/r\/fict\/button\.json$/)
  expect((await getRegistryItems([item.addCommandArgument], { cwd }))[0].name).toBe('button')
  expect(await readdir(cwd)).toEqual(['package.json'])
})

it('keeps dependency edges and metadata in offline and remote registry indexes', async () => {
  const source = pathToFileURL(path.resolve('apps/v4/public/r/index.json')).href
  const index = await cli.getShadcnRegistryIndex()
  const entries = ['button-group-example', 'font-inter'].map(name => index.find(item => item.name === name)!)
  for (const name of ['@fict', '@shadcn', 'builtin', source]) {
    const catalog = await getRegistry(name, { cwd })
    for (const expected of entries) {
      expect(catalog.items.find(item => item.name === expected.name)).toMatchObject(expected)
    }
  }
  const font = {
    name: 'font-inter', type: 'registry:font', version: '2.0.1', title: 'My font',
    font: { import: 'Inter', family: 'My Inter', provider: 'google', variable: '--font-local' },
    meta: { display: 'swap' },
  }
  const address = pathToFileURL(path.join(cwd, 'index.json')).href
  await put('index.json', [font])
  expect((await getRegistry(address, { cwd })).items).toEqual([font])
  await put('index.json', [{ ...font, font: undefined }])
  await expect(getRegistry(address, { cwd })).rejects.toBeInstanceOf(RegistryParseError)
})

it('uses the same custom layout, dependency graph and conflicts as CLI view and add', async () => {
  const options = { cwd, config: { componentsDir: 'src/kit/ui', aliases: { base: '~' } } }
  const items = ['button-group-example', 'font-inter', 'button']
  const requested = await getRegistryItems(items, options)
  expect(requested.map(item => item.name)).toEqual(items)
  const resolved = await resolveRegistryItems(items, options)
  expect(resolved.files?.some(file => file.path === 'src/kit/ui/tooltip.tsx')).toBe(true)
  expect(resolved.fonts?.[0].font.import).toBe('Inter')
  expect(resolved.files?.filter(file => file.path.endsWith('/button.tsx'))).toHaveLength(1)
  await addRegistryItems(items, { ...options, silent: true, dryRun: true })
  expect(await readdir(cwd)).toEqual(['package.json'])
  await addRegistryItems(items, { ...options, silent: true, skipInstall: true })
  expect(await runView({ cwd, items })).toEqual(requested)
  for (const file of resolved.files ?? []) expect(await read(file.path)).toBe(file.content)
  expect((await runDiff({ cwd })).changed).toEqual([])
})

it('reports typed registry errors and keeps failed credentials out of search results and diagnostics', async () => {
  await expect(getRegistry('foo', { cwd })).rejects.toBeInstanceOf(RegistryInvalidNamespaceError)
  for (const itemName of ['missing', '@fict/missing', '@shadcn/constructor']) {
    const result = getRegistryItems([itemName], { cwd })
    await expect(result).rejects.toBeInstanceOf(RegistryItemNotFoundError)
    await expect(result).rejects.toMatchObject({ itemName, statusCode: 404 })
  }
  await expect(getRegistryItems(['@unknown/item'], { cwd })).rejects.toBeInstanceOf(RegistryNotConfiguredError)
  const server = createServer((_req, res) => { res.writeHead(403); res.end('private') })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  try {
    const address = server.address()
    if (!address || typeof address === 'string') throw new Error('Expected test address')
    const url = 'http://127.0.0.1:' + address.port + '/private/{name}.json'
    const options = { cwd, config: { registries: { '@studio': url, '@other': url + '?key=${FICTCN_MISSING_SECRET}' } } }
    await expect(getRegistry('@other', options)).rejects.toBeInstanceOf(RegistryMissingEnvironmentVariablesError)
    const error = await getRegistryItems(['@studio/card'], options).catch(error => error)
    expect(error).toBeInstanceOf(RegistryForbiddenError)
    expect(error).toMatchObject({ code: 'FORBIDDEN', statusCode: 403 })
    expect(JSON.stringify(error)).not.toContain('private')
    const result = await searchRegistries(['@studio', '@fict'], { ...options, continueOnError: true, limit: 1 })
    expect(result.errors?.map(e => e.registry)).toEqual(['@studio'])
    expect(result.items).toHaveLength(1)
    expect(JSON.stringify(result)).not.toContain('private')
  } finally {
    server.close()
    await once(server, 'close')
  }
})
