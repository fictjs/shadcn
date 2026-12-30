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
