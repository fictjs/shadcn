import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'

import { main } from '../src/cli/main'
import { runAdd, runApply, runDiff, runInit, loadConfig, loadLock } from '../src'
import { hashContent } from '../src/core/io'

const roots: string[] = []
const config = 'fictcn.json'
const lock = 'fictcn.lock.json'
const globals = 'src/styles/globals.css'
const button = 'src/components/ui/button.tsx'
const input = 'src/components/ui/input.tsx'
const read = (root: string, name: string) => readFile(path.join(root, name), 'utf8')
const write = (root: string, name: string, content: string) => writeFile(path.join(root, name), content)

async function createProject() {
  const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-apply-'))
  roots.push(cwd)
  await write(cwd, 'package.json', '{"name":"fixture"}')
  return cwd
}

async function install() {
  const cwd = await createProject()
  await runInit({ cwd, skipInstall: true })
  await runAdd({ cwd, components: ['button', 'input', 'button-demo'], skipInstall: true })
  const original = await read(cwd, config)
  await write(cwd, config, original.replace('"style":', '// My buttons\n  "style":'))
  await write(cwd, globals, (await read(cwd, globals)) + '.local { color: peru; }\n')
  return cwd
}
afterEach(async () => {
  await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true })))
})

describe('apply design settings', () => {
  it('previews every change and keeps example sources, config comments and CSS outside managed areas intact', async () => {
    const cwd = await install()
    const before = await loadLock(cwd)
    const icons = 'src/lib/component-icons.ts'
    const tracked = [config, globals, button, input, icons, lock]
    const snapshot = () => Promise.all(tracked.map(file => read(cwd, file)))
    const original = await snapshot()
    const options = { cwd, preset: 'mira', skipInstall: true }
    const plan = await runApply({ ...options, dryRun: true })
    expect(plan.files.sort()).toEqual([...tracked].sort())
    expect(await snapshot()).toEqual(original)
    await main(['node', 'fictcn', 'apply', 'mira', '--cwd', cwd, '--skip-install'])
    const installed = await snapshot()
    expect(installed[0]).toContain('// My buttons')
    expect(installed[1]).toContain('.local { color: peru; }')
    expect(installed[2]).toContain('h-7')
    expect(original[4]).toContain("createGlyph('lucide', 'ArrowUpIcon'")
    expect(installed[4]).toContain("createGlyph('hugeicons', 'ArrowUpIcon'")
    expect((await loadConfig(cwd)).style).toBe('mira')
    const current = await loadLock(cwd)
    expect(current.components['button-demo']).toEqual(before.components['button-demo'])
    expect(current.components.button.files[button]).toBe(hashContent(installed[2]))
    expect((await runApply(options)).files).toEqual([])
    expect(await snapshot()).toEqual(installed)
    expect((await runDiff({ cwd })).changed).toEqual([])
  })

  it('refuses a partial write when one or more templates or CSS sections have local edits', async () => {
    const cwd = await install()
    await write(cwd, input, '// customized')
    const original = await Promise.all([config, globals, button, lock].map(file => read(cwd, file)))
    const apply = { cwd, preset: 'lyra', skipInstall: true }
    await expect(runApply(apply)).rejects.toThrow(input)
    expect(await Promise.all([config, globals, button, lock].map(file => read(cwd, file)))).toEqual(original)
    await runApply({ ...apply, force: true })
    expect(await read(cwd, input)).not.toContain('// customized')
    const applied = await read(cwd, config)
    await write(cwd, globals, (await read(cwd, globals)).replace('--font-sans:', '--custom:'))
    await expect(runApply({ ...apply, preset: 'nova' })).rejects.toThrow(/Local changes/)
    expect(await read(cwd, config)).toEqual(applied)
  })

  it('applies font and theme independently and preserves comments on nested JSONC settings', async () => {
    const cwd = await install()
    const options = { cwd, skipInstall: true, silent: true }
    await runApply({ ...options, font: 'inter', iconLibrary: 'lucide', rtl: true })
    const current = (await read(cwd, config)).replace('"font":', '// Team font\n    "font":')
    await write(cwd, config, current)
    const result = await runApply({ ...options, preset: 'sera', only: 'fonts' })
    expect(result.files).toEqual([config, globals])
    expect(result.dependencies.sort()).toEqual(['@fontsource-variable/noto-sans', '@fontsource-variable/playfair-display'])
    expect(await read(cwd, config)).toContain('// Team font')
    const first = await loadConfig(cwd)
    expect(first.style).toBe('tailwind-css-vars')
    expect(first.design).toEqual({ rtl: true, iconLibrary: 'lucide', font: 'noto-sans', fontHeading: 'playfair-display' })
    await runApply({ ...options, preset: 'mira', theme: 'orange', menuColor: 'inverted', only: 'theme' })
    const second = await loadConfig(cwd)
    expect(second.design).toMatchObject({ ...first.design, theme: 'orange' })
    expect(second.design?.menuColor).toBe('inverted')
    expect(await read(cwd, globals)).toContain('[data-slot=dropdown-menu-content]')
    expect(second.style).toBe(first.style)
    await runApply({ ...options, preset: 'mira', only: ' fonts, font, ' })
    const partial = await loadConfig(cwd)
    expect(partial.design).toMatchObject({ menuColor: 'inverted', theme: 'orange', font: 'inter' })
    await runApply({ ...options, preset: 'sera', only: 'font' })
    const css = await read(cwd, globals)
    expect(css.match(/@fictcn fonts:start/g)).toHaveLength(1)
    expect(css).not.toContain('@fontsource-variable/inter')
    expect(css).toContain('@fontsource-variable/playfair-display')
  })

  it('reapplies website templates with the installed source and refuses to replace local edits', async () => {
    const cwd = await createProject()
    const options = { cwd, skipInstall: true }
    const registry = pathToFileURL(path.resolve('apps/v4/public/r/fict/index.json')).href
    await write(cwd, config, JSON.stringify({ registry }))
    await runInit(options)
    await runAdd({ ...options, components: ['button', 'select'] })
    const icons = 'src/lib/component-icons.ts'
    const plan = { ...options, style: 'mira', iconLibrary: 'hugeicons', rtl: true } as const
    const result = await runApply(plan)
    expect(result.dependencies).toEqual(['@hugeicons/core-free-icons@1.2.1'])
    expect(await read(cwd, button)).toContain('h-7')
    expect(await read(cwd, icons)).toContain("from '@hugeicons/core-free-icons'")
    expect(await read(cwd, 'src/components/ui/direction.tsx')).toContain("TextDirection = 'rtl'")
    expect((await loadLock(cwd)).components.button.source).toBe(registry)
    expect((await runDiff({ cwd })).changed).toEqual([])
    await write(cwd, button, '// mine')
    await expect(runApply({ ...options, style: 'nova' })).rejects.toThrow(button)
    expect((await loadConfig(cwd)).style).toBe('mira')
    expect(await read(cwd, button)).toBe('// mine')
  })

  it('rejects ambiguous or missing input before modifying a project', async () => {
    const cwd = await createProject()
    await expect(runApply({ cwd, preset: 'lyra' })).rejects.toThrow(/init/)
    await runInit({ cwd, skipInstall: true })
    await expect(runApply({ cwd })).rejects.toThrow(/at least one/)
    await expect(runApply({ cwd, preset: 'sera', only: 'style' })).rejects.toThrow(/--only/)
    await expect(main(['node', 'fictcn', '-c', cwd, 'apply', 'nova', '--preset', 'mira'])).rejects.toThrow(/one preset/)
  })
})

it('round trips inline colors across components, examples, blocks and theme-only updates', async () => {
  const cwd = await createProject()
  const cli = (...args: string[]) => main(['node', 'fictcn', '-c', cwd, ...args, '--skip-install', '--silent'])
  await cli('init', '--no-css-variables', '--base-color', 'olive', 'button', 'typography-demo', 'login-01')
  const example = 'src/examples/typography-demo.tsx'
  const block = 'src/components/blocks/login-01.tsx'
  const snapshot = () => Promise.all([button, example, block].map(name => read(cwd, name)))
  const before = await snapshot()
  expect((await loadConfig(cwd)).cssVariables).toBe(false)
  expect(before[0]).toContain('dark:hover:bg-[oklch(')
  for (const source of before) expect(source).toContain('dark:text-[oklch(')
  expect((await runDiff({ cwd })).changed).toEqual([])
  await cli('apply', '--only', 'theme', '--base-color', 'mist')
  const after = await snapshot()
  for (const [index, source] of after.entries()) expect(source).not.toBe(before[index])
  expect((await runDiff({ cwd })).changed).toEqual([])
  await write(cwd, block, '// custom')
  await expect(cli('apply', '--css-variables')).rejects.toThrow(/Local changes/)
  expect((await loadConfig(cwd)).cssVariables).toBe(false)
  expect(await read(cwd, button)).toBe(after[0])
  await cli('apply', '--css-variables', '--force')
  expect((await loadConfig(cwd)).cssVariables).toBe(true)
  expect(await read(cwd, button)).toContain('bg-primary text-primary-foreground')
  expect(await read(cwd, example)).toContain('text-muted-foreground')
  expect(await read(cwd, block)).toContain('text-foreground')
  expect((await runDiff({ cwd })).changed).toEqual([])
})

it('keeps the default color strategy and validates the stored preference', async () => {
  const cwd = await createProject()
  await runInit({ cwd, components: ['button'], skipInstall: true })
  expect(await read(cwd, button)).toContain('bg-primary')
  await write(cwd, config, '{"cssVariables":"true"}')
  await expect(loadConfig(cwd)).rejects.toThrow('cssVariables')
})
