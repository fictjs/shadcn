import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import {
  parseRegistryName, registryConfigSchema, resolveRegistryRequest,
} from '../packages/registry/src'
import { main } from '../src/cli/main'
import { loadConfig, runAdd, runApply, runDiff, runInfo, runListFromRegistry, runRemove, runSearchFromRegistry, runUpdate, runView } from '../src'

let cwd: string
const read = (file: string) => readFile(path.join(cwd, file), 'utf8')
const put = (file: string, data: string | object) =>
  writeFile(path.join(cwd, file), typeof data === 'string' ? data : JSON.stringify(data))
beforeEach(async () => {
  cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-namespace-'))
  await put('package.json', '{}')
})
afterEach(async () => { await rm(cwd, { recursive: true, force: true }) })

it('parses nested item names and substitutes the selected style and environment in requests', () => {
  expect(parseRegistryName('button')).toBeUndefined()
  expect(parseRegistryName('@team/cards/news')).toEqual({ namespace: '@team', name: 'cards/news' })
  for (const value of ['@team/../a', '@team//news', '@team/%2f', '@team', '@team/a?token=1']) {
    expect(() => parseRegistryName(value)).toThrow()
  }
  const config = {
    url: 'https://example.org/{style}/{name}.json?key=${TOKEN}',
    headers: { Authorization: 'Bearer ${TOKEN}' }, params: { language: 'a & b' },
  }
  expect(() => resolveRegistryRequest(config, 'news', 'nova', {})).toThrow('Missing registry environment variable TOKEN')
  const request = resolveRegistryRequest(config, 'cards/news', 'nova', { TOKEN: 'hello&x=1' })
  expect(request.url).toBe('https://example.org/nova/cards/news.json?key=hello%26x%3D1&language=a+%26+b')
  expect(request.headers.authorization).toBe('Bearer hello&x=1')
  expect(() => resolveRegistryRequest(config, 'news', 'nova', { TOKEN: '\nsecret' + '\rx' })).toThrow('Invalid registry')
})

it('validates explicit registry templates without disclosing credentials', async () => {
  const registries = {
    '@demo': 'file:///registry/{name}.json',
    '@team': { url: 'https://example.org/{name}?token=secret', params: { tag: 'secret' }, headers: { key: 'secret' } },
  }
  await put('fictcn.json', { registries })
  expect((await loadConfig(cwd)).registries).toEqual(registries)
  const info = await runInfo(cwd)
  expect(info.config.registries).toEqual({ '@demo': 'file:', '@team': 'https://example.org' })
  expect(JSON.stringify(info)).not.toContain('secret')
  expect(await read('fictcn.json')).toContain('secret')
  for (const url of ['ftp://a/{name}', 'file:///tmp/registry.json', 'https://{name}.org/', 'https://a:b@a/{name}']) {
    expect(registryConfigSchema.safeParse({ '@team': url }).success).toBe(false)
  }
  await put('fictcn.json', { registries: { '@fict': registries['@demo'] } })
  await expect(loadConfig(cwd)).rejects.toThrow('cannot override')
})

const manifest = (name: string, registryDependencies: string[] = [], edition = 1) => ({
  name, type: 'registry:ui', registryDependencies,
  files: [{ type: 'registry:ui', path: name + '.tsx', content: 'export const edition = ' + edition }],
})

it('resolves nested namespace and builtin items through view, install, diff, update and removal', async () => {
  const url = pathToFileURL(cwd).href + '/{name}.json'
  await put('fictcn.json', { registries: { '@shop': url, '@news': url } })
  await put('order.json', manifest('order', ['@news/hero', 'button', 'total']))
  await put('hero.json', manifest('hero', ['button']))
  await put('total.json', manifest('total'))
  await put('registry.json', { name: 'shop', items: [{ name: 'order', type: 'registry:ui' }] })
  const items = ['@shop/order']
  const news = '@news/hero'
  expect(await runListFromRegistry({ cwd, registry: '@shop' })).toContain(items[0])
  expect(await runSearchFromRegistry('order', { cwd, registry: '@shop' })).toContain(items[0])
  expect((await runView({ cwd, registry: '@shop', items: ['order'] }))[0].name).toEqual(items[0])
  const resolved = await runView({ cwd, items, dependencies: true })
  expect(resolved.map(item => item.name)).toEqual(['button', news, '@shop/total', ...items])
  const result = await runAdd({ cwd, components: [...items, 'badge'], skipInstall: true })
  expect(result.added).toContain('badge')
  expect(result.added).toContain(news)
  expect(await read('src/components/ui/hero.tsx')).toContain('edition = 1')
  expect(JSON.parse(await read('fictcn.lock.json')).components[news].source).toBe('@news')
  expect((await runDiff({ cwd })).changed).toEqual([])
  await put('hero.json', manifest('hero', ['button'], 2))
  expect((await runDiff({ cwd })).changed).toEqual([news])
  await runUpdate({ cwd, skipInstall: true })
  expect(await read('src/components/ui/hero.tsx')).toContain('edition = 2')
  expect((await runRemove({ cwd, entries: items })).removed).toEqual(items)
  await put('hero.json', manifest('hero', items))
  await expect(runView({ cwd, items })).rejects.toThrow('Circular registry')
  await expect(runView({ cwd, items: ['@missing/card'] })).rejects.toThrow('Unconfigured registry')
  expect((await runView({ cwd, items: ['@shadcn/card'] }))[0].name).toBe('@shadcn/card')
})

it('keeps authenticated requests separate from the lock, errors, redirects and other clients', async () => {
  const calls: string[] = []
  const server = createServer((request, response) => {
    calls.push(request.url! + ' ' + request.headers.authorization)
    if (request.url!.startsWith('/to/')) {
      response.writeHead(302, { Location: '/unsafe' })
      return response.end()
    }
    response.end(JSON.stringify(manifest('news', [], request.url!.startsWith('/nova/') ? 2 : 1)))
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  try {
    const address = server.address()
    if (!address || typeof address === 'string') throw new Error()
    const base = 'http://127.0.0.1:' + address.port
    const template = { url: base + '/{style}/{name}', headers: { authorization: 'Bearer A' }, params: { key: 'secret' } }
    await put('fictcn.json', { registries: {
      '@team': template, '@other': { ...template, headers: { authorization: 'Bearer B' } },
      '@redirect': { ...template, url: base + '/to/{name}' },
    } })
    await runAdd({ cwd, components: ['@team/news'], skipInstall: true })
    expect(await read('fictcn.lock.json')).not.toMatch(/Bearer|secret|127\.0\.0\.1/)
    await runView({ cwd, items: ['@other/news'] })
    expect(calls).toEqual(['/tailwind-css-vars/news?key=secret Bearer A', '/tailwind-css-vars/news?key=secret Bearer B'])
    await expect(runView({ cwd, items: ['@redirect/news'] })).rejects.toThrow(/^Failed to load @redirect\/news \(network error\).$/)
    expect(calls.length).toBe(3)
    await runApply({ cwd, style: 'nova', skipInstall: true })
    expect(await read('src/components/ui/news.tsx')).toContain('edition = 2')
    expect((await runDiff({ cwd })).changed).toEqual([])
  } finally {
    server.close()
    await once(server, 'close')
  }
})

it('adds multiple registry templates to JSONC atomically and preserves existing definitions', async () => {
  const initial = '{\r\n  // Custom library\r\n  "libDir": "utils",\r\n}\r\n'
  await put('fictcn.json', initial)
  const args = ['node', 'fictcn', '-c', cwd, 'registry', 'add', '--silent']
  const team = '@team=https://one.example.com/{name}.json?lang=zh'
  const local = '@local=file:///tmp/collection/{name}.json'
  await main([...args, team, local, '--dry-run'])
  await expect(main([...args, team, '@bad=file:///tmp/missing.json'])).rejects.toThrow('template')
  expect(await read('fictcn.json')).toBe(initial)
  await main([...args, team, local])
  const changed = await read('fictcn.json')
  expect(changed).toContain('// Custom library\r\n')
  expect((await loadConfig(cwd)).registries).toEqual({
    '@team': 'https://one.example.com/{name}.json?lang=zh', '@local': 'file:///tmp/collection/{name}.json',
  })
  await main([...args, team, '@local', '@fict'])
  const replace = team.replace('one.example', 'two.example')
  await expect(main([...args, replace])).rejects.toThrow('--force')
  expect(await read('fictcn.json')).toBe(changed)
  await main([...args, replace, '--force'])
  expect(await read('fictcn.json')).toContain('two.example')
})

it('lists and searches across project namespaces before pagination, without fetching item files', async () => {
  const url = pathToFileURL(cwd).href + '/{name}.json'
  await put('fictcn.json', { registries: { '@shop': url, '@news': url } })
  await put('registry.json', { items: [{ name: 'order-items', type: 'registry:ui' }] })
  expect(await runSearchFromRegistry('order-items', { cwd })).toContain('@news/order-items')
  const logger = vi.spyOn(console, 'log').mockImplementation(() => {})
  try {
    await main(['node', 'fictcn', 'search', '@shop', '@news', '@shop', '-q', 'order', '-l', '1', '--json', '-c', cwd])
    expect(JSON.parse(logger.mock.calls.at(-1)![0])).toMatchObject({
      items: [{ name: '@shop/order-items' }], pagination: { hasMore: true, total: 2 },
    })
    await main(['node', 'fictcn', '-c', cwd, 'list', '@news', '-q', 'order', '-t', 'ui', '--json'])
    expect(JSON.parse(logger.mock.calls.at(-1)![0])).toMatchObject({
      items: [{ name: '@news/order-items' }], pagination: { hasMore: false, total: 1 },
    })
  } finally {
    logger.mockRestore()
  }
})

it('only removes shared files after their last owner and ignores inherited keys', async () => {
  await runAdd({ cwd, components: ['button', '@fict/button', 'theme-slate', '@shadcn/theme-slate'], skipInstall: true })
  const button = 'src/components/ui/button.tsx'
  const css = 'src/styles/globals.css'
  const original = await read(button)
  expect((await runRemove({ cwd, entries: ['constructor', '__proto__'] })).missing).toHaveLength(2)
  await runRemove({ cwd, entries: ['@fict/button', 'theme-slate'] })
  expect(await read(button)).toBe(original)
  expect(await read(css)).toContain('theme-slate.css')
  expect((await runDiff({ cwd })).changed).toEqual([])
  await runRemove({ cwd, entries: ['button', '@shadcn/theme-slate'] })
  await expect(read(button)).rejects.toMatchObject({ code: 'ENOENT' })
  expect(await read(css)).not.toContain('theme-slate.css')
})

it('inherits package registries without copying secrets or shadowing future changes', async () => {
  const url = pathToFileURL(cwd).href + '/{name}.json'
  const team = { url: 'https://example.org/{name}', headers: { Authorization: 'secret' } }
  await put('package.json', { registries: { '@shop': url, '@team': team } })
  await put('hero.json', manifest('hero'))
  await runAdd({ cwd, components: ['@shop/hero'], skipInstall: true })
  expect(await read('fictcn.json')).not.toContain('registries')
  expect(await read('src/components/ui/hero.tsx')).toContain('edition = 1')
  expect(JSON.stringify(await runInfo(cwd))).not.toContain('secret')
  expect(await read('fictcn.lock.json')).not.toContain('secret')
  await put('fictcn.json', { registries: { '@team': url } })
  expect((await loadConfig(cwd)).registries).toEqual({ '@team': url, '@shop': url })
  await put('package.json', { registries: { '@fict': url } })
  await expect(loadConfig(cwd)).rejects.toThrow('built-in')
  await put('package.json', { registries: { '@team': 'secret' } })
  await expect(loadConfig(cwd)).rejects.toThrow('package.json')
  await expect(loadConfig(cwd)).rejects.not.toThrow('secret')
})

it('writes only newly registered endpoints when a package registry already exists', async () => {
  await put('package.json', { registries: { '@existing': 'https://example.org/{name}' } })
  await main(['node', 'fictcn', 'registry', 'add', '@new=https://example.org/{name}', '-c', cwd])
  expect(JSON.parse(await read('fictcn.json')).registries).toEqual({ '@new': 'https://example.org/{name}' })
  expect(Object.keys((await loadConfig(cwd)).registries!).sort()).toEqual(['@existing', '@new'])
})

it('loads namespaced credentials per project with process precedence and no cross-request state', async () => {
  const calls: string[] = []
  const server = createServer((request, response) => {
    calls.push(request.url! + ' ' + request.headers.authorization)
    response.end(JSON.stringify(request.url?.startsWith('/registry') ? [manifest('news', [])] : manifest('news', [])))
  })
  const second = await mkdtemp(path.join(tmpdir(), 'fictcn-next-project-'))
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  try {
    const address = server.address()
    if (!address || typeof address === 'string') throw new Error()
    const config = { registries: { '@private': {
      url: 'http://127.0.0.1:' + address.port + '/{name}',
      headers: { Authorization: 'Bearer ${FICTCN_TEST_PRIVATE_KEY}' }, params: { site: '${FICTCN_TEST_SITE}' },
    } } }
    await put('fictcn.json', config)
    await put('.env', 'FICTCN_TEST_PRIVATE_KEY=base\nFICTCN_TEST_SITE=base')
    await put('.env.development', 'FICTCN_TEST_SITE=dev')
    await put('.env.development.local', 'FICTCN_TEST_SITE="dev 2"\nFICTCN_TEST_PRIVATE_KEY=dev')
    await put('.env.local', 'FICTCN_TEST_PRIVATE_KEY=first')
    await writeFile(path.join(second, 'package.json'), '{}')
    await writeFile(path.join(second, 'fictcn.json'), JSON.stringify(config))
    await writeFile(path.join(second, '.env'), 'FICTCN_TEST_PRIVATE_KEY=second\nFICTCN_TEST_SITE=next')
    await runAdd({ cwd, components: ['@private/news'], skipInstall: true })
    await runView({ cwd: second, items: ['@private/news'] })
    expect(process.env.FICTCN_TEST_PRIVATE_KEY).toBeUndefined()
    vi.stubEnv('FICTCN_TEST_PRIVATE_KEY', 'shell')
    await runListFromRegistry({ cwd, registry: '@private' })
    expect(calls).toEqual(['/news?site=dev+2 Bearer first', '/news?site=next Bearer second', '/registry?site=dev+2 Bearer shell'])
    expect(await read('fictcn.lock.json')).not.toMatch(/first|second|dev\+2|Bearer/)
  } finally {
    vi.unstubAllEnvs()
    server.close()
    await once(server, 'close')
    await rm(second, { recursive: true, force: true })
  }
})
