import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'

import { presetValues } from '../packages/styles/src/preset'
import {
  DEFAULT_CONFIG, getBuiltinComponent, renderRegistryManifest, runAdd, runApply, runDiff, runInit, runUpdate, runView,
} from '../src'

describe('component icon installation', () => {
  it.each(presetValues.iconLibrary)('generates only the selected %s SVG components', iconLibrary => {
    const config = { ...DEFAULT_CONFIG, design: { iconLibrary }, libDir: 'library' }
    const item = renderRegistryManifest(getBuiltinComponent('component-icons')!, config)
    const [file] = item.files
    expect(file.path).toBe('library/component-icons.ts')
    expect(file.type).toBe('registry:lib')
    expect(file.content.match(/export const \w+Icon = /g)).toHaveLength(23)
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

it('installs a catalog placeholder from a custom registry and changes its library with apply', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-icon-catalog-'))
  const registry = path.join(cwd, 'registry.json')
  const options = { cwd, skipInstall: true }
  const source = "import { IconPlaceholder as Glyph } from '@/app/(create)/components/icon-placeholder'\n" +
    'export const Mail = () => <Glyph lucide="BellRing" radix="BellIcon" class="size-4" />'
  const file = path.join(cwd, 'src/components/blocks/inbox.tsx')
  const docs = [
    { name: 'inbox', type: 'registry:block', dependencies: ['@fictjs/shadcn-icons@^0.1.0'],
      files: [{ path: 'src/components/blocks/inbox.tsx', type: 'registry:block', content: source }] },
    { name: 'custom', type: 'registry:ui',
      files: [{ path: 'custom.tsx', type: 'registry:ui', content: source.replace('icon-placeholder', 'custom-icon') }] },
  ]
  try {
    await writeFile(path.join(cwd, 'package.json'), '{}')
    await writeFile(registry, JSON.stringify(docs))
    await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify({ registry: pathToFileURL(registry).href }))
    await runInit(options)
    const [block, custom] = await runView({ cwd, items: ['inbox', 'custom'] })
    expect(block.dependencies).toEqual(['@fictjs/shadcn-icons@^0.1.0'])
    expect(custom.files[0].content).toContain('custom-icon')
    expect(custom.dependencies).toEqual([])
    await runAdd({ ...options, components: ['inbox'] })
    expect(await readFile(file, 'utf8')).toContain("import { BellRing } from '@fictjs/shadcn-icons/lucide'")
    const result = await runApply({ ...options, iconLibrary: 'hugeicons' })
    expect(result.dependencies).toContain('@hugeicons/core-free-icons@1.2.1')
    expect(await readFile(file, 'utf8')).toContain("from '@fictjs/shadcn-icons/hugeicons'")
    expect((await runDiff({ cwd })).changed).toEqual([])
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})

describe('extended example glyphs', () => {
  it.each(presetValues.iconLibrary)('shares the component renderer in %s without duplicating its shapes', iconLibrary => {
    const config = { ...DEFAULT_CONFIG, design: { iconLibrary }, libDir: 'library', aliases: { base: '~' } }
    const item = renderRegistryManifest(getBuiltinComponent('example-icons')!, config)
    const [file] = item.files
    expect(file.path).toBe('library/example-icons.ts')
    expect(file.type).toBe('registry:lib')
    expect(item.registryDependencies).toEqual(['component-icons'])
    expect(file.content.match(/export const \w+ = /g)).toHaveLength(334)
    expect(file.content).toContain('import { createGlyph } from "~/library/component-icons"')
    expect(file.content).toContain(`createGlyph('${iconLibrary}',`)
    expect(file.content).not.toMatch(/from ['"](?:react|\.\.\/glyph)/)
    expect(file.content).not.toContain('function createGlyph')
    expect(item.dependencies).toEqual(iconLibrary === 'hugeicons' ? ['@hugeicons/core-free-icons@1.2.1'] : [])
  })

  it.each(['builtin', pathToFileURL(path.resolve('apps/v4/public/r/fict/index.json')).href])(
    'keeps %s gallery sources lazy and switches both icon sets in a JavaScript installation', async registry => {
      const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-gallery-icons-'))
      const options = { cwd, skipInstall: true }
      const library = (entry: string) => readFile(path.join(cwd, 'src/lib/' + entry + '.js'), 'utf8')
      try {
        await writeFile(path.join(cwd, 'package.json'), '{}')
        await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify({ ...DEFAULT_CONFIG, registry, tsx: false }))
        await runInit(options)
        await runAdd({ ...options, components: ['select'] })
        await expect(library('example-icons')).rejects.toMatchObject({ code: 'ENOENT' })
        expect(await library('component-icons')).not.toContain('ArchiveIcon')
        await runAdd({ ...options, components: ['example-icons-demo'] })
        expect(await library('example-icons')).toContain("createGlyph('lucide'")
        const result = await runApply({ ...options, iconLibrary: 'hugeicons' })
        expect(result.dependencies).toContain('@hugeicons/core-free-icons@1.2.1')
        for (const entry of ['component-icons', 'example-icons']) {
          expect(await library(entry)).toContain("createGlyph('hugeicons'")
        }
        expect((await runDiff({ cwd })).changed).toEqual([])
      } finally {
        await rm(cwd, { recursive: true, force: true })
      }
    },
  )
})
