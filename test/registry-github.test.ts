import { afterEach, expect, it, vi } from 'vitest'
import {
  githubRegistrySession, parseGitHubItem, parseGitHubRegistry, gitHubItemAddress,
} from '../packages/registry/src/github'

const sha = '97'.repeat(20)
const origin = 'https://raw.githubusercontent.com/studio/ui/' + sha
const root = { name: 'studio', homepage: 'https://example.org', include: ['parts/registry.json'] }
const item = (name: string, file: string, dependencies: string[] = []) => ({
  name, type: 'registry:ui', registryDependencies: dependencies, files: [{ type: 'registry:ui', path: file }],
})
const chunk = { items: [
  item('cards/order', 'order entry.tsx', ['price', 'button']),
  item('price', 'price.tsx'), item('other', 'unrelated.tsx'),
] }
const json = (value: unknown) => Response.json(value)
function fixture(edition = 1) {
  return vi.fn(async (input: URL, options?: RequestInit): Promise<Response> => {
    expect(options?.redirect).toBe('error')
    const url = String(input)
    if (url.startsWith('https://api.github.com/repos/studio/ui/commits/')) return json({ sha })
    if (url === origin + '/registry.json') return json(root)
    if (url === origin + '/parts/registry.json') return json(chunk)
    if (url === origin + '/parts/order%20entry.tsx') return new Response('export const edition = ' + edition)
    if (url === origin + '/parts/price.tsx') return new Response('export const price = 3')
    return new Response('missing', { status: 404 })
  })
}
afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

it('parses nested GitHub entries, refs and scoped names without interpreting local manifests as repositories', () => {
  const name = 'studio/ui/cards/order#releases/v1'
  const input = parseGitHubItem(name)!
  expect(input.item).toBe('cards/order')
  expect(input.source).toEqual({ owner: 'studio', repo: 'ui', ref: 'releases/v1' })
  expect(gitHubItemAddress(input.source, input.item)).toBe(name)
  for (const local of ['foo/bar', 'foo/bar/x.json', '@team/foo/bar', 'a/../foo', 'https://a/b/c', 'x/y/../a']) {
    expect(parseGitHubItem(local)).toBeUndefined()
  }
  for (const ref of ['-main', '', 'a b', '../master', 'x#y']) expect(() => parseGitHubRegistry('ui/kit#' + ref)).toThrow('ref')
})

it('pins a branch once, uses chunk-relative sources and reads only the requested dependency graph', async () => {
  const fetcher = fixture()
  vi.stubGlobal('fetch', fetcher)
  const reader = githubRegistrySession('studio/ui#release/v1')
  const catalog = await reader.catalog()
  expect(catalog.items[0].files?.[0]).toEqual({ path: 'parts/order entry.tsx', type: 'registry:ui' })
  expect(fetcher).toHaveBeenCalledTimes(3)
  const selected = await reader.items(['cards/order'])
  expect(selected.map(item => item.name)).toEqual(['cards/order', 'price'])
  expect(selected[1].files?.[0].content).toContain('price = 3')
  expect(fetcher.mock.calls.map(([url]) => url.href)).toEqual([
    'https://api.github.com/repos/studio/ui/commits/release%2Fv1',
    origin + '/registry.json', origin + '/parts/registry.json',
    origin + '/parts/order%20entry.tsx', origin + '/parts/price.tsx',
  ])
  expect((await reader.validate()).valid).toBe(false) // missing unrelated file
  expect(fetcher).toHaveBeenCalledTimes(6)
  for (const [, init] of fetcher.mock.calls) {
    expect(init?.redirect).toBe('error')
    expect(init?.headers).not.toHaveProperty('authorization')
  }
})

it('keeps token access on the GitHub API and does not retry child files with more privileges', async () => {
  vi.stubEnv('GH_TOKEN', 'fixture-token')
  const fetcher = vi.fn(async (url: URL, init: RequestInit) => {
    const token = new Headers(init.headers).get('authorization')
    if (url.hostname === 'raw.githubusercontent.com') {
      expect(token).toBeNull()
      return new Response('private', { status: 404 })
    }
    expect(url.hostname).toBe('api.github.com')
    expect(token).toBe('Bearer fixture-token')
    expect(url.searchParams.get('ref')).toBe(sha)
    if (url.pathname.endsWith('/registry.json')) return json({ ...root, include: [], items: [item('test', 'card.ts')] })
    return new Response('hello')
  })
  vi.stubGlobal('fetch', fetcher)
  const data = await githubRegistrySession('studio/ui#' + sha).items(['test'])
  expect(data[0].files?.[0].content).toBe('hello')
  expect(fetcher).toHaveBeenCalledTimes(3)

  const anonymous = fixture()
  vi.stubGlobal('fetch', anonymous)
  await expect(githubRegistrySession('studio/ui#' + sha).items(['other'])).rejects.toThrow('HTTP 404')
  expect(anonymous).toHaveBeenCalledTimes(3)
  expect(anonymous.mock.calls.every(([url]) => url.hostname === 'raw.githubusercontent.com')).toBe(true)
})

it('reports escaping paths and cycles without opening any other URL or local path', async () => {
  const read = vi.fn(async () => json({
    ...root, items: [item('unsafe', 'file:///tmp/x')], include: ['../registry.json', 'registry.json'],
  }))
  vi.stubGlobal('fetch', read)
  const report = await githubRegistrySession('studio/ui#' + sha).validate()
  expect(report.valid).toBe(false)
  expect(report.diagnostics).toHaveLength(3)
  expect(read).toHaveBeenCalledTimes(1)
})
