import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'

import { presetValues } from '../packages/styles/src/preset'
import {
  DEFAULT_CONFIG, getBuiltinComponent, renderRegistryManifest, runAdd, runApply, runDiff, runInit, runUpdate,
} from '../src'

describe('component icon installation', () => {
  it.each(presetValues.iconLibrary)('generates only the selected %s SVG components', iconLibrary => {
    const config = { ...DEFAULT_CONFIG, design: { iconLibrary }, libDir: 'library' }
    const item = renderRegistryManifest(getBuiltinComponent('component-icons')!, config)
    const [file] = item.files
    expect(file.path).toBe('library/component-icons.ts')
    expect(file.type).toBe('registry:lib')
    expect(file.content.match(/export const \w+Icon = /g)).toHaveLength(21)
    expect(file.content).toContain(`createGlyph('${iconLibrary}',`)
    expect(file.content).not.toMatch(/from ['"](?:react|\.\.\/glyph)/)
    expect(item.dependencies).toEqual(iconLibrary === 'hugeicons' ? ['@hugeicons/core-free-icons@1.2.1'] : [])
  })

  it('selects glyphs when adding from the website and respects custom libraries with the same name', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-remote-icons-'))
    const file = path.join(cwd, 'src/lib/component-icons.ts')
    const options = { cwd, skipInstall: true }
    try {
      await writeFile(path.join(cwd, 'package.json'), '{}')
      const registry = pathToFileURL(path.resolve('apps/v4/public/r/fict/index.json')).href
      const config = { ...DEFAULT_CONFIG, registry, design: { iconLibrary: 'tabler' } }
      await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify(config))
      await runAdd({ ...options, components: ['select'] })
      expect(await readFile(file, 'utf8')).toContain("createGlyph('tabler'")
      expect((await runDiff({ cwd })).changed).toEqual([])

      const index = path.join(cwd, 'index.json')
      await writeFile(index, JSON.stringify([{
        name: 'component-icons', type: 'registry:lib',
        files: [{ path: 'src/lib/component-icons.ts', content: 'export const custom = true' }],
      }]))
      await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify({ ...config, registry: pathToFileURL(index).href }))
      await runAdd({ ...options, components: ['component-icons'], overwrite: true })
      expect(await readFile(file, 'utf8')).toBe('export const custom = true\n')
    } finally {
      await rm(cwd, { force: true, recursive: true })
    }
  })

  it('switches the shared source without rewriting its consumers and detects user edits', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-icons-'))
    const file = path.join(cwd, 'src/lib/component-icons.ts')
    try {
      await writeFile(path.join(cwd, 'package.json'), '{}')
      const options = { cwd, skipInstall: true }
      await runInit(options)
      await runAdd({ ...options, components: ['component-icons-demo'] })
      expect(await readFile(file, 'utf8')).toContain("createGlyph('lucide'")
      const result = await runApply({ ...options, iconLibrary: 'hugeicons' })
      expect(result.files).toEqual(['fictcn.json', 'src/lib/component-icons.ts', 'fictcn.lock.json'])
      expect(result.dependencies).toEqual(['@hugeicons/core-free-icons@1.2.1'])
      expect((await runDiff({ cwd })).changed).toEqual([])
      await writeFile(file, '// custom')
      await expect(runApply({ ...options, iconLibrary: 'tabler' })).rejects.toThrow(/component-icons/)
      await runUpdate({ ...options, components: ['component-icons'], force: true })
      expect(await readFile(file, 'utf8')).toContain("from '@hugeicons/core-free-icons'")
      await runApply({ ...options, iconLibrary: 'phosphor' })
      expect(await readFile(file, 'utf8')).toContain("createGlyph('phosphor'")
      expect((await runDiff({ cwd })).changed).toEqual([])
    } finally {
      await rm(cwd, { force: true, recursive: true })
    }
  })
})
