import { expect, it } from 'vitest'
import { DEFAULT_CONFIG, fetchTree, getItemTargetPath, getShadcnRegistryIndex, resolveTree, runView } from '../src'
import { RegistryItemNotFoundError, RegistryValidationError } from '../src/registry-api'

it('resolves a legacy index in discovery order with first match and cycle guards', async () => {
  const index = [
    { name: 'a', registryDependencies: ['b', 'c'] },
    { name: 'b', registryDependencies: ['c', 'a'] },
    { name: 'c' }, { name: 'b' }, { name: 'd' },
  ]
  expect(await resolveTree(index, ['a', 'unknown', 'b', 'd'])).toEqual([index[0], index[1], index[2], index[4]])
  expect(await resolveTree(index, ['missing'])).toEqual([])
})

it('renders the requested Fict style and examples entirely from the offline index', async () => {
  const tree = await resolveTree(await getShadcnRegistryIndex(), ['dialog', 'button-demo', 'font-inter'])
  expect(tree.map(item => item.name)).toEqual(['dialog', 'component-icons', 'button', 'overlay-branches', 'button-demo', 'font-inter'])
  const rendered = await fetchTree('radix-mira', tree)
  const items = tree.map(item => item.name)
  expect(rendered).toEqual(await runView({ items, config: { ...DEFAULT_CONFIG, style: 'mira' } }))
  const standard = await fetchTree('new-york', [{ name: '@shadcn/button' }])
  expect(standard).toEqual(await runView({ items: ['button'], config: DEFAULT_CONFIG }))
  expect(standard[0].files).not.toEqual(rendered[2].files)
  await expect(fetchTree('unknown', tree)).rejects.toBeInstanceOf(RegistryValidationError)
  await expect(fetchTree('mira', [{ name: '@custom/button' }])).rejects.toBeInstanceOf(RegistryItemNotFoundError)
})

it('resolves a supplied target first and respects the two configuration layouts', async () => {
  const config = {
    resolvedPaths: {
      cwd: '/app', tailwindConfig: '', tailwindCss: '/app/styles.css', components: '/app/components',
      lib: '/app/lib', hooks: '/app/hooks', ui: '/app/ui', utils: '/app/lib/utils',
    },
  }
  expect(await getItemTargetPath(config, { type: 'registry:ui' })).toBe('/app/ui')
  expect(await getItemTargetPath(config, { type: 'registry:file' })).toBeNull()
  expect(await getItemTargetPath(config, { type: 'registry:file' }, 'files')).toBe('files')
  expect(await getItemTargetPath(DEFAULT_CONFIG, { type: 'registry:ui' })).toBe('src/components/ui')
  expect(await getItemTargetPath(DEFAULT_CONFIG, { type: 'registry:hook' })).toBe('src/lib/hooks')
  expect(await getItemTargetPath(DEFAULT_CONFIG, { type: 'registry:block' })).toBe('src/components/blocks')
})
