import { once } from 'node:events'
import { createServer } from 'node:http'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { DEFAULT_CONFIG, searchRegistry } from '../src'

let url: string
const requests: URL[] = []
const ranked = ['zinnia', 'lavender', 'cornflower', 'daisy', 'iris'].map((name, index) => ({
  name, type: index === 1 ? 'registry:block' : 'registry:ui',
}))
const server = createServer((req, res) => {
  const request = new URL(req.url!, url)
  const params = request.searchParams
  requests.push(request)
  if (request.pathname === '/broken/registry.json') {
    res.end(JSON.stringify({ items: [], pagination: { offset: 1 } }))
    return
  }
  if (request.pathname === '/static/registry.json') {
    res.end(JSON.stringify({ items: [{ name: 'a-flower', type: 'registry:ui' }, { name: 'stone', type: 'registry:block' }] }))
    return
  }
  const entries = params.get('q') === 'none' ? [] : ranked
  const limit = request.pathname === '/capped/registry.json' ? 1 : Number(params.get('limit') || 10)
  const offset = Number(params.get('offset') || '0')
  res.end(JSON.stringify({
    name: 'garden', homepage: url, items: entries.slice(offset, offset + limit),
    pagination: { limit, offset, total: entries.length, hasMore: offset + limit < entries.length },
  }))
})
beforeEach(async () => {
  requests.length = 0
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Expected test address')
  url = 'http://127.0.0.1:' + address.port
})
afterEach(async () => {
  server.close()
  await once(server, 'close')
})

it('passes the requested page and keeps server order, tags and pagination for one source', async () => {
  const config = { ...DEFAULT_CONFIG, registries: { '@garden': url + '/{name}.json?lang=zh' } }
  const options = { config, registry: '@garden', type: 'ui,registry:block', limit: 2, offset: 1 }
  const first = await searchRegistry('flowers & bulbs', options)
  expect(Object.fromEntries(requests[0].searchParams)).toEqual({
    q: 'flowers & bulbs', type: 'registry:ui,registry:block', limit: '2', offset: '1', lang: 'zh',
  })
  expect(first.items.map(item => item.name)).toEqual(['@garden/lavender', '@garden/cornflower'])
  expect(first.pagination).toEqual({ limit: 2, offset: 1, total: 5, hasMore: true })
  expect((await searchRegistry('none', { registry: url + '/registry.json' })).items).toEqual([])
  await expect(searchRegistry('x', { registry: url + '/broken/registry.json' })).rejects.toThrow()
})

it('over-fetches dynamic sources and applies the combined offset only once', async () => {
  const registries = [url + '/static/registry.json', url + '/registry.json']
  const options = { registries, offset: 2, limit: 2 }
  const page = await searchRegistry('flower', options)
  expect(requests).toHaveLength(2)
  for (const request of requests) expect(Object.fromEntries(request.searchParams)).toEqual({ q: 'flower', limit: '4' })
  expect(page.pagination).toEqual({ total: 6, offset: 2, limit: 2, hasMore: true })
  expect(page.items.map(item => item.name)).toEqual(['cornflower', 'daisy'])
  const end = await searchRegistry('flower', { ...options, offset: 4 })
  expect(end.pagination.hasMore).toBe(false)
  expect(end.items.map(item => item.name)).toEqual(['iris', 'a-flower'])
  const capped = await searchRegistry('flower', { registries: [registries[0], url + '/capped/registry.json'], limit: 3 })
  expect(capped.pagination).toEqual({ total: 6, offset: 0, limit: 3, hasMore: false })
})

it('retains a combined offset when other registries are skipped', async () => {
  const skipped: string[] = []
  const result = await searchRegistry('flower', {
    registries: [url + '/registry.json', url + '/broken/registry.json'], limit: 2, offset: 1,
    onUnavailable: source => skipped.push(source),
  })
  expect(skipped).toHaveLength(1)
  expect(result.items.map(item => item.name)).toEqual(['lavender', 'cornflower'])
})
