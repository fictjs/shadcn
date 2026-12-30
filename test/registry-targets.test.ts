import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { expect, it } from 'vitest'
import { runAdd, runDiff, runView } from '../src'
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
    ].map(([type, path, target]) => ({ path, type, target, content: "import { cn } from '@/lib/cn'" }))
    await writeFile(index, JSON.stringify([{ name: 'company/kit', type: 'registry:item', files }]))
    const items = ['company/kit']
    const [item] = await runView({ cwd, items })
    expect(item.files.map(file => file.path)).toEqual([
      'kit/components/ui/label.tsx', 'kit/support/data.ts', 'kit/support/hooks/read.ts', 'config/example.ts',
      'kit/components/cards/app.tsx', 'kit/components/ui/field.tsx', 'kit/support/hooks/use-test.ts', 'kit/support/helpers.ts',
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

it.each(['@bad/name.ts', '@ui/', '@lib/../bad', '/absolute.ts', 'C:\\file.ts', 'https://example.com', '', null])(
  'rejects invalid registry file target %j', target => expect(() => registryFileTarget(target)).toThrow(),
)
