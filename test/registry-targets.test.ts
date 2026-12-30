import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { expect, it } from 'vitest'
import { runAdd, runDiff, runView } from '../src'
import { searchRegistry } from '../src/commands/search'
import { registryFileTarget } from '../src/registry/source'

it('resolves typed source files and explicit shadcn targets into the project layout', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-target-'))
  try {
    const index = path.join(cwd, 'index.json')
    const config = {
      registry: pathToFileURL(index).href, aliases: { base: '~' },
      componentsDir: 'kit/components/ui', libDir: 'kit/support',
    }
    await writeFile(path.join(cwd, 'package.json'), '{}')
    await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify(config))
    const files = [
      ['registry:ui', 'components/label.tsx', undefined],
      ['registry:lib', 'support/data.ts', undefined],
      ['registry:hook', 'hooks/read.ts', undefined],
      ['registry:file', 'example.ts', 'config/example.ts'],
      ['registry:component', 'app.tsx', '@components/cards/app.tsx'],
      ['registry:ui', 'control.tsx', '@ui/field.tsx'],
      ['registry:file', 'h.ts', '@hooks/use-test.ts'],
      ['registry:file', 'helpers.ts', '@lib/helpers.ts'],
      ['registry:block', 'orders.tsx', undefined],
      ['registry:block', 'registry/team/components/routes/checkout.tsx', undefined],
      ['registry:ui', 'registry/team/ui/status/label.tsx', undefined],
      ['registry:lib', 'registry/team/lib/data/format.ts', undefined],
      ['registry:hook', 'registry/team/hooks/data/page.ts', undefined],
      ['registry:file', 'tools.ts', '~/tools/tool.ts'],
    ].map(([type, path, target]) => ({ path, type, target, content: "import { cn } from '@/lib/cn'" }))
    await writeFile(index, JSON.stringify([{ name: 'company/kit', type: 'registry:item', files }]))
    const items = ['company/kit']
    const [item] = await runView({ cwd, items })
    expect(item.files.map(file => file.type)).toEqual(files.map(file => file.type))
    expect(item.files[6].target).toBe('kit/support/hooks/use-test.ts')
    expect(item.files.map(file => file.path)).toEqual([
      'kit/components/ui/label.tsx', 'kit/support/data.ts', 'kit/support/hooks/read.ts', 'config/example.ts',
      'kit/components/cards/app.tsx', 'kit/components/ui/field.tsx', 'kit/support/hooks/use-test.ts', 'kit/support/helpers.ts',
      'kit/components/orders.tsx', 'kit/components/routes/checkout.tsx', 'kit/components/ui/status/label.tsx',
      'kit/support/data/format.ts', 'kit/support/hooks/data/page.ts', 'tools/tool.ts',
    ])
    await runAdd({ cwd, components: items, skipInstall: true })
    for (const file of item.files) {
      expect(await readFile(path.join(cwd, file.path), 'utf8')).toBe("import { cn } from '~/kit/support/cn'\n")
    }
    expect((await runDiff({ cwd })).changed).toEqual([])
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})

it.each(['~/', '~//outside', '~/C:/bad', '~/../outside', '@bad/name.ts', '@ui/', '@lib/../bad', '/absolute.ts', 'C:\\file.ts', 'https://example.com', '', null])(
  'rejects invalid registry file target %j', target => expect(() => registryFileTarget(target)).toThrow(),
)

it('keeps the declared item and file types across search, view and installation', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-target-'))
  try {
    const index = path.join(cwd, 'index.json')
    const registry = pathToFileURL(index).href
    const types = ['item', 'file', 'page', 'ui', 'component', 'theme', 'lib', 'hook']
    const entries = types.map(name => ({
      name, type: 'registry:' + name,
      files: [{ type: 'registry:file', path: name + '.txt', content: name, target: 'custom/' + name + '.txt' }],
    }))
    await writeFile(index, JSON.stringify(entries))
    await writeFile(path.join(cwd, 'package.json'), '{}')
    await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify({ registry }))
    for (const name of types) {
      const result = await searchRegistry('', { cwd, type: 'REGISTRY:' + name.toUpperCase() })
      expect(result.items.map(record => record.name)).toEqual([name])
      expect(result.items[0].type).toBe('registry:' + name)
    }
    const items = await runView({ cwd, items: types })
    expect(items.map(item => item.type)).toEqual(entries.map(entry => entry.type))
    expect(items.map(item => item.files[0].target)).toEqual(entries.map(entry => entry.files[0].target))
    await runAdd({ cwd, components: types, skipInstall: true })
    expect((await runDiff({ cwd })).changed).toEqual([])
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})

it('rejects type changes hidden by the lock bucket and missing mandatory targets', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-target-'))
  try {
    const index = path.join(cwd, 'index.json')
    const registry = pathToFileURL(index).href
    const name = 'bad'
    await writeFile(index, JSON.stringify([{ name, type: 'registry:ui' }]))
    await writeFile(path.join(cwd, 'bad.json'), JSON.stringify({
      name, type: 'registry:page', files: [{ path: 'index.ts', content: '' }],
    }))
    await expect(runView({ cwd, registry, items: [name] })).rejects.toThrow('does not match')
    await writeFile(path.join(cwd, 'bad.json'), JSON.stringify({
      name, type: 'registry:file', files: [{ type: 'registry:file', path: 'file.ts', content: '' }],
    }))
    await expect(runView({ cwd, items: ['./bad.json'] })).rejects.toThrow('explicit target')
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})
