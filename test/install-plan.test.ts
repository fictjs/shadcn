import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, beforeEach, expect, it } from 'vitest'

import { runAdd, runThemeApply } from '../src'

let cwd: string
beforeEach(async () => {
  cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-plan-'))
  await writeFile(path.join(cwd, 'package.json'), '{}')
})
afterEach(async () => {
  await rm(cwd, { recursive: true, force: true })
})

it('rejects an unknown late theme before creating files or configuration', async () => {
  await expect(runThemeApply({ cwd, themes: ['theme-slate', 'missing'] })).rejects.toThrow('Unknown theme: missing')
  expect(await readdir(cwd)).toEqual(['package.json'])
})

it('rejects distinct contents for the same path across component and block manifests', async () => {
  const file = path.join(cwd, 'index.json')
  await writeFile(file, JSON.stringify([
    { name: 'one', type: 'registry:ui', files: [{ path: 'src/helper.ts', content: 'export const x = 1' }] },
    { name: 'two', type: 'registry:block', files: [{ path: 'src/./helper.ts', content: 'export const x = 2' }] },
  ]))
  await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify({ registry: pathToFileURL(file).href }))
  const options = { cwd, components: ['one', 'two'], overwrite: true, skipInstall: true }
  await expect(runAdd({ ...options, dryRun: true })).rejects.toThrow('Conflicting registry targets')
  await expect(runAdd(options)).rejects.toThrow('Conflicting registry targets')
  expect((await readdir(cwd)).sort()).toEqual(['fictcn.json', 'index.json', 'package.json'])
})

it('shares stylesheet registration between add and theme apply and preserves charset order', async () => {
  const css = path.join(cwd, 'global.css')
  await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify({ css: 'global.css' }))
  await writeFile(css, '@charset "UTF-8";\r\n@import "tailwindcss";\r\n')
  await runAdd({ cwd, components: ['button', 'theme-slate'], skipInstall: true })
  await runThemeApply({ cwd, themes: ['theme-slate'] })
  expect(await readFile(css, 'utf8')).toBe(
    '@charset "UTF-8";\r\n@import "./themes/theme-slate.css";\r\n@import "tailwindcss";\r\n',
  )
})

it('resolves initial components before scaffolding and retains generated tokens when applying a theme', async () => {
  const { main } = await import('../src/cli/main')
  const init = (...args: string[]) => main(['node', 'fictcn', '-c', cwd, 'init', '-ys', '--skip-install', ...args])
  await expect(init('button', 'missing')).rejects.toThrow('missing')
  expect(await readdir(cwd)).toEqual(['package.json'])
  const names = ['select', 'button-demo', 'login-01', 'theme-slate']
  await init('-d', ...names, '--dry-run')
  expect(await readdir(cwd)).toEqual(['package.json'])
  await init('-b', 'radix', '-d', ...names)
  expect(JSON.parse(await readFile(path.join(cwd, 'fictcn.json'), 'utf8')).style).toBe('nova')
  const globals = await readFile(path.join(cwd, 'src/styles/globals.css'), 'utf8')
  expect(globals).toContain('@import "tailwindcss"')
  expect(globals).toContain('theme-slate.css')
  expect(globals).toContain('@fictcn design:start')
  const file = path.join(cwd, 'src/components/ui/button.tsx')
  await writeFile(file, '// my button')
  const select = path.join(cwd, 'src/components/ui/select.tsx')
  const block = path.join(cwd, 'src/components/blocks/login-01.tsx')
  const theme = path.join(cwd, 'src/styles/themes/theme-slate.css')
  const example = path.join(cwd, 'src/examples/button-demo.tsx')
  const files = [select, block, theme, example]
  const original = await Promise.all(files.map(file => readFile(file, 'utf8')))
  for (const file of files) await rm(file)
  await init('--no-reinstall')
  await init('--reinstall', '--dry-run')
  for (const file of files) await expect(readFile(file)).rejects.toMatchObject({ code: 'ENOENT' })
  await init('--reinstall')
  expect(await Promise.all(files.map(file => readFile(file, 'utf8')))).toEqual(original)
  expect(await readFile(path.join(cwd, 'src/styles/globals.css'), 'utf8')).toBe(globals)
  expect(await readFile(select, 'utf8')).toContain('export function Select(')
  expect(await readFile(file, 'utf8')).toBe('// my button')
})
