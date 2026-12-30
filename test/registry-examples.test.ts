import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import previews from '../apps/v4/content/docs/components/fict/preview-catalog.json'
import {
  getBuiltinExample, listBuiltinExampleNames, loadLock, runAdd, runDiff, runInit, runList, runListFromRegistry,
  runRemove, runUpdate,
} from '../src'

describe('installable Fict examples', () => {
  it('lists examples separately from framework components', () => {
    const names = listBuiltinExampleNames()
    expect(names).toEqual([...new Set(Object.values(previews).flat())].sort((a, b) => a.localeCompare(b, 'en')))
    expect(names.length).toBeGreaterThanOrEqual(774)
    expect(JSON.parse(runList({ type: 'examples', json: true })).map((entry: { name: string }) => entry.name)).toEqual(names)
    expect(runList({ type: 'components' })).not.toContain('button-group-example')
    expect(getBuiltinExample('../button')).toBeNull()
    expect(getBuiltinExample('button-group-example')?.registryDependencies).toContain('example-icons')
    expect(getBuiltinExample('button-group-example')?.dependencies).not.toContain('lucide@0.474.0')
    expect(getBuiltinExample('icon-demo')?.dependencies).toContain('lucide@0.474.0')
  })

  it.each(['builtin', pathToFileURL(path.resolve('apps/v4/public/r/fict')).href])(
    'installs, checks and removes an example from %s', async registry => {
      const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-example-'))
      await writeFile(path.join(cwd, 'package.json'), '{}')
      await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify({
        componentsDir: 'kit/ui', libDir: 'kit/lib', aliases: { base: '~' }, registry,
      }))
      await runInit({ cwd, skipInstall: true })
      expect(await runListFromRegistry({ cwd, type: 'examples' })).toContain('button-group-example')
      const components = ['button-group-example']
      const file = path.join(cwd, 'kit/examples/button-group-example.tsx')
      const preview = await runAdd({ cwd, components, dryRun: true })
      expect(preview.added).toEqual(expect.arrayContaining(['button-group-example', 'button-group', 'tooltip', 'direction', 'example-icons', 'component-icons']))
      await expect(readFile(file)).rejects.toMatchObject({ code: 'ENOENT' })
      await runAdd({ cwd, components, skipInstall: true })
      const initial = await readFile(file, 'utf8')
      expect(initial).toContain('~/kit/ui/tooltip')
      expect(initial).toContain('~/kit/lib/example-icons')
      expect(await readFile(path.join(cwd, 'kit/lib/example-icons.ts'), 'utf8')).toContain('~/kit/lib/component-icons')
      expect(initial).not.toContain('@/components')
      expect((await loadLock(cwd)).components['button-group-example'].source).toBe(registry)
      expect((await runDiff({ cwd })).changed).toEqual([])
      await writeFile(file, 'local changes')
      expect((await runUpdate({ cwd, skipInstall: true })).skipped).toContain('button-group-example')
      await runUpdate({ cwd, components, force: true, skipInstall: true })
      expect(await readFile(file, 'utf8')).toBe(initial)
      await runRemove({ cwd, entries: components })
      await expect(readFile(file)).rejects.toMatchObject({ code: 'ENOENT' })
      expect((await loadLock(cwd)).components.tooltip).toBeDefined()
    },
  )
})
