import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { expect, it } from 'vitest'
import { runSearchFromRegistry } from '../src/commands/search'

it.each(['builtin', pathToFileURL(path.resolve('apps/v4/public/r/fict')).href])(
  'filters and paginates the %s index before requesting any files', async registry => {
    const options = { registry, type: 'registry:hook,lib', json: true, limit: 3 }
    const first = JSON.parse(await runSearchFromRegistry('', options))
    const last = JSON.parse(await runSearchFromRegistry('', { ...options, offset: 12 }))
    expect(first.pagination).toEqual({ total: 14, limit: 3, offset: 0, hasMore: true })
    expect(first.items).toHaveLength(3)
    expect(first.items[0]).toMatchObject({ name: 'component-icons', type: 'registry:lib' })
    expect(last.pagination).toEqual({ total: 14, limit: 3, offset: 12, hasMore: false })
    expect(last.items).toMatchObject([
      { name: 'use-toast', type: 'registry:hook' },
      { name: 'utils', type: 'registry:lib' },
    ])
    const hooks = JSON.parse(await runSearchFromRegistry('use-form', { ...options, type: 'hook' }))
    expect(hooks.items.map((item: { name: string }) => item.name)).toEqual(['use-form', 'use-form-action'])
    const examples = JSON.parse(await runSearchFromRegistry('select-', { ...options, type: 'example' }))
    expect(examples.items[0].type).toBe('registry:example')
    const empty = JSON.parse(await runSearchFromRegistry('no-such-item', options))
    expect(empty.pagination.total).toBe(0)
    expect(empty.items).toEqual([])
  },
)

it('rejects unknown filters and invalid pagination', async () => {
  await expect(runSearchFromRegistry('test', { type: 'bad' })).rejects.toThrow('Unknown registry type')
  await expect(runSearchFromRegistry('test', { limit: 0 })).rejects.toThrow('Limit')
  await expect(runSearchFromRegistry('test', { offset: -1 })).rejects.toThrow('Offset')
})
