import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { defaultPresets, presetValues } from '../packages/styles/src/preset'
import {
  registryBaseColorSchema, registryBaseConfigSchema, configJsonSchema, registryResolvedItemsTreeSchema, searchResultsSchema, rawConfigSchema,
} from '../packages/registry/src/schema'
import {
  registryChunkSchema, registryIndexSchema, registryItemSchema, registrySchema, type Registry,
} from '../packages/registry/src/schema'

it('exposes valid item metadata without source code in the public index', () => {
  const index = registryIndexSchema.parse(JSON.parse(readFileSync('apps/v4/public/r/index.json', 'utf8')))
  const { items } = registrySchema.parse(JSON.parse(readFileSync('apps/v4/public/r/fict/registry.json', 'utf8')))
  expect(index).toHaveLength(items.length)
  for (const [i, entry] of index.entries()) {
    const item = items[i]
    expect(entry).toMatchObject({ name: item.name, type: item.type, manifest: 'fict/' + item.name + '.json' })
    expect(entry.registryDependencies ?? []).toEqual(item.registryDependencies ?? [])
    if (item.type === 'registry:font') expect(entry.font).toEqual(item.font)
    expect(entry.files).toBeUndefined()
  }
})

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

it('keeps overrides sparse while defaulting complete portable workspace settings', () => {
  const config = { style: 'nova', aliases: { components: '@/components' }, tailwind: { baseColor: 'neutral' } }
  expect(registryBaseConfigSchema.parse(config)).toEqual(config)
  expect(rawConfigSchema.safeParse(config).success).toBe(false)
  const complete = rawConfigSchema.parse({
    ...config, aliases: { ...config.aliases, utils: '@/lib/utils' }, tailwind: { ...config.tailwind, css: 'style.css' },
  })
  expect(complete).toMatchObject({ tsx: true, rsc: false, tailwind: { cssVariables: true } })
  expect(registryItemSchema.safeParse({ type: 'registry:base', name: 'wrong', config: { menuColor: 'unknown' } }).success).toBe(false)
})

it('validates presets, resolved installation trees and search pages', () => {
  const presets = Object.entries(defaultPresets).map(([name, preset]) => ({ name, base: 'fict', ...preset }))
  expect(configJsonSchema.parse({ presets }).presets).toEqual(presets)
  expect(registryResolvedItemsTreeSchema.parse({ dependencies: ['cn'] })).toEqual({ dependencies: ['cn'] })
  expect(registryResolvedItemsTreeSchema.safeParse({ fonts: [{ name: 'inter' }] }).success).toBe(false)
  const result = {
    items: [{ registry: '@demo', name: 'card', addCommandArgument: '@demo/card' }],
    pagination: { total: 1, limit: 1, offset: 0, hasMore: false },
    errors: [{ registry: '@unavailable', message: 'offline' }],
  }
  expect(searchResultsSchema.parse(result)).toEqual(result)
  expect(searchResultsSchema.safeParse({ ...result, pagination: { ...result.pagination, offset: -1 } }).success).toBe(false)
})

it('serves both light and dark registry colors for every preset base and legacy slate', () => {
  for (const name of [...presetValues.baseColor, 'slate']) {
    const data = JSON.parse(readFileSync('apps/v4/public/r/colors/' + name + '.json', 'utf8'))
    const colors = registryBaseColorSchema.parse(data)
    for (const mode of ['light', 'dark'] as const) {
      expect(colors.inlineColors[mode].primary).toBeTruthy()
      expect(colors.cssVarsV4?.[mode]?.background).toBeTruthy()
    }
  }
})
