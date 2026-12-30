import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { loadConfig, runAdd, runDiff, runUpdate, runView } from '../src'
import { main } from '../src/cli/main'

let cwd: string
const read = (file: string) => readFile(path.join(cwd, file), 'utf8')
const put = (file: string, data: string | object) =>
  writeFile(path.join(cwd, file), typeof data === 'string' ? data : JSON.stringify(data))
const news = (edition: number) => ({
  name: 'news', type: 'registry:ui', registryDependencies: ['button'],
  files: [{ path: 'news.tsx', type: 'registry:ui', content: 'export const edition = ' + edition }],
})
beforeEach(async () => {
  cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-direct-'))
  await put('package.json', '{}')
  await put('news.json', news(1))
})
afterEach(async () => { await rm(cwd, { recursive: true, force: true }) })

it.each(['path', 'url'])('installs and refreshes a manifest by %s and then by name', async type => {
  const address = type === 'path' ? './news.json' : pathToFileURL(path.join(cwd, 'news.json')).href
  const items = [address, 'label']
  const result = await runView({ cwd, items, dependencies: true })
  expect(result.map(item => item.name)).toEqual(['button', 'news', 'label'])
  const args = ['node', 'fictcn', 'add', ...items, '--skip-install', '--silent', '-c', cwd]
  await main([...args, '--dry-run'])
  expect((await readdir(cwd)).sort()).toEqual(['news.json', 'package.json'])
  await put('fictcn.json', '{\n // custom directory\n "componentsDir": "app/ui",\n}\n')
  await main(args)
  expect((await loadConfig(cwd)).registryItems).toEqual({ news: address })
  expect(await read('fictcn.json')).toContain('// custom directory')
  expect(await read('app/ui/news.tsx')).toContain('edition = 1')
  expect((await runDiff({ cwd })).changed).toEqual([])
  await put('news.json', news(2))
  expect((await runDiff({ cwd, components: ['news'] })).changed).toEqual(['news'])
  await runUpdate({ cwd, skipInstall: true })
  expect(await read('app/ui/news.tsx')).toContain('edition = 2')
  await put('news.json', { ...news(2), name: 'something-else' })
  await expect(runUpdate({ cwd, skipInstall: true })).rejects.toThrow('matching name')
})

it('keeps explicit addresses out of implicit lock resolution and rejects ambiguous or private URLs', async () => {
  await put('copy.json', news(2))
  await expect(runAdd({ cwd, components: ['./news.json', './copy.json'] })).rejects.toThrow('Conflicting registry sources')
  await expect(runView({ cwd, items: ['https://example.org/foo.json?key=secret'] })).rejects.toThrow('private sources')
  expect((await readdir(cwd)).sort()).toEqual(['copy.json', 'news.json', 'package.json'])
  await put('fictcn.lock.json', { version: 1, components: {
    './news.json': { name: 'news', source: './news.json', version: '1', files: {}, installedAt: '2026-04-01' },
  } })
  await expect(runDiff({ cwd })).rejects.toThrow('Unknown registry component')
})

it('follows explicit public HTTP items and dependencies already configured by the project', async () => {
  const server = createServer((_, response) => {
    response.end(JSON.stringify({ ...news(2), name: 'featured', registryDependencies: ['news'],
      files: [{ type: 'registry:ui', path: 'featured.tsx', content: 'export const featured = true' }] }))
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  try {
    const address = server.address()
    if (!address || typeof address === 'string') throw new Error()
    const url = 'http://127.0.0.1:' + address.port + '/featured'
    await runAdd({ cwd, components: ['news.json'], skipInstall: true })
    await runAdd({ cwd, components: [url], skipInstall: true })
    const items = await runView({ cwd, items: ['featured'], dependencies: true })
    expect(items.map(item => item.name)).toEqual(['button', 'news', 'featured'])
    expect((await runDiff({ cwd, components: ['featured'] })).changed).toEqual([])
    expect((await loadConfig(cwd)).registryItems).toEqual({ news: './news.json', featured: url })
  } finally {
    server.close()
    await once(server, 'close')
  }
})
