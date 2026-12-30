import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import {
  registryChunkSchema, registryItemSchema, registrySchema, type Registry,
} from '../packages/registry/src/schema'

it('distinguishes roots, include fragments and portable item settings', () => {
  const registry: Registry = registrySchema.parse({
    name: 'shop', homepage: 'https://example.org', include: ['cards/registry.json'],
  })
  const name: string = registry.name
  expect(name).toBe('shop')
  expect(registry.items).toEqual([])
  expect(registryChunkSchema.parse({ items: [] })).toEqual({ items: [] })
  expect(registrySchema.safeParse({ items: [] }).success).toBe(false)
  expect(registryChunkSchema.safeParse({}).success).toBe(false)
  const item = { name: 'cards', type: 'registry:item', meta: { tags: ['card'] }, vendor: 'shop' }
  expect(registryItemSchema.parse(item)).toEqual(item)
  expect(registryItemSchema.safeParse({ ...item, type: 'registry:bad' }).success).toBe(false)
  expect(registryItemSchema.safeParse({ ...item, type: 'registry:font' }).success).toBe(false)
  expect(registryItemSchema.safeParse({ ...item, cssVars: { light: { bg: 3 } } }).success).toBe(false)
})

it.each(['registry:page', 'registry:file'])('requires a destination for %s files', type => {
  const file = { path: 'source.tsx', type }
  const item = { name: 'orders', type: 'registry:block', files: [file] }
  expect(registryItemSchema.safeParse(item).success).toBe(false)
  expect(registryItemSchema.safeParse({ ...item, files: [{ ...file, target: 'src/orders.tsx' }] }).success).toBe(true)
})

it('validates every published website item including the destination of each example page', () => {
  const load = (name: string) => JSON.parse(readFileSync('apps/v4/public/r/fict/' + name + '.json', 'utf8'))
  for (const { name } of load('index')) {
    const item = registryItemSchema.parse(load(name))
    expect(item.name).toBe(name)
    if (item.type === 'registry:example') expect(item.files?.[0].target).toBe('src/examples/' + name + '.tsx')
  }
})
