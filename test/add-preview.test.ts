import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { runAdd, runAddPreview, runInit } from '../src'
import { main } from '../src/cli/main'

let cwd: string
beforeEach(async () => {
  cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-preview-'))
  await writeFile(path.join(cwd, 'package.json'), '{}')
})
afterEach(async () => {
  vi.restoreAllMocks()
  await rm(cwd, { recursive: true, force: true })
})

it('supports quiet non-interactive init, add and apply while keeping errors visible', async () => {
  const output = vi.spyOn(console, 'log').mockImplementation(() => {})
  const cli = (args: string[]) => main(['node', 'fictcn', '-c', cwd, ...args, '-ys', '--skip-install'])
  await cli(['init', '-f'])
  await cli(['add', 'button', 'theme-default'])
  await cli(['apply', 'mira'])
  await cli(['init'])
  await expect(cli(['add', 'missing-item'])).rejects.toThrow('missing-item')
  expect(output).not.toHaveBeenCalled()
  expect(await readFile(path.join(cwd, 'src/components/ui/button.tsx'), 'utf8')).toContain('h-7')
})

it('views transitive components and theme imports even before init without creating any files', async () => {
  const options = { cwd, components: ['button-group-example', 'theme-slate'] }
  const view = await runAddPreview({ ...options, view: true })
  expect(view).toContain('src/examples/button-group-example.tsx')
  expect(view).toContain('export function Button(')
  expect(view).toContain('src/styles/globals.css')
  expect(view).toContain('@import "./themes/theme-slate.css"')
  const output = vi.spyOn(console, 'log').mockImplementation(() => {})
  await main(['node', 'fictcn', '-c', cwd, 'add', 'button-group-example', '--view', 'src/components/ui/button.tsx'])
  expect(output.mock.calls[0][0]).toContain('export function Button(')
  expect(output.mock.calls[0][0]).not.toContain('export function ButtonGroup(')
  await expect(runAddPreview({ ...options, view: '../package.json' })).rejects.toThrow('No file matching')
  await expect(runAddPreview({ ...options, view: true, diff: true })).rejects.toThrow('either')
  expect(await readdir(cwd)).toEqual(['package.json'])
})

it('shows the installed design and compares local edits without overriding them or the lock', async () => {
  const options = { cwd, skipInstall: true, components: ['select'] }
  await runInit({ cwd, skipInstall: true, style: 'mira', iconLibrary: 'tabler' })
  expect(await runAddPreview({ ...options, diff: 'component-icons' })).toContain("+export const")
  const view = await runAddPreview({ ...options, view: 'component-icons' })
  expect(view).toContain("createGlyph('tabler'")
  await runAdd(options)
  const file = path.join(cwd, 'src/lib/component-icons.ts')
  expect(view).toContain(await readFile(file, 'utf8'))
  expect(await runAddPreview({ ...options, diff: true })).toBe('No changes.')
  const lock = await readFile(path.join(cwd, 'fictcn.lock.json'), 'utf8')
  await writeFile(file, 'local edit\n')
  const output = vi.spyOn(console, 'log').mockImplementation(() => {})
  await main(['node', 'fictcn', 'add', 'select', '-c', cwd, '--overwrite', '--diff'])
  expect(output.mock.calls[0][0]).toContain('-local edit')
  expect(output.mock.calls[0][0]).not.toContain('Index: src/components/ui/select.tsx')
  expect(await readFile(file, 'utf8')).toBe('local edit\n')
  expect(await readFile(path.join(cwd, 'fictcn.lock.json'), 'utf8')).toBe(lock)
})
