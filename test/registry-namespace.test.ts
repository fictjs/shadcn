import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, expect, it } from 'vitest'
import {
  parseRegistryName, registryConfigSchema, resolveRegistryRequest,
} from '../packages/registry/src'
import { loadConfig, runInfo } from '../src'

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
  expect(request.headers.get('authorization')).toBe('Bearer hello&x=1')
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
