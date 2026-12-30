import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { parse } from '@babel/parser'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { loadConfig, loadLock, runAdd, runAddPreview, runApply, runDiff, runInit, runRemove, runUpdate, runView } from '../src'
import { runDoctor } from '../src/commands/doctor'
import { main } from '../src/cli/main'

let cwd: string
const read = (file: string) => readFile(path.join(cwd, file), 'utf8')
const write = (file: string, source: string) => writeFile(path.join(cwd, file), source)
beforeEach(async () => {
  cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-js-'))
  await write('package.json', '{"type":"module"}')
})
afterEach(async () => { await rm(cwd, { recursive: true, force: true }) })

it('uses JS and JSX in commands, path overrides, imports, previews and lock files', async () => {
  const args = ['node', 'fictcn', '-c', cwd, 'init', '--javascript', '--skip-install', '--preset', 'mira']
  await main([...args, '--dry-run'])
  expect(await readdir(cwd)).toEqual(['package.json'])
  await main(args)
  const config = await loadConfig(cwd)
  expect(config.tsx).toBe(false)
  expect(config.tailwindConfig).toBe('tailwind.config.js')
  expect(await read('tailwind.config.js')).toContain('./src/components/ui/**/*.{js,jsx}')
  expect(await read('src/styles/globals.css')).toContain('../../tailwind.config.js')
  expect(await read('jsconfig.json')).toContain('"@/*"')
  for (const file of ['tailwind.config.js', 'src/lib/variants.js', 'src/lib/cn.js']) {
    parse(await read(file), { sourceType: 'module' })
  }
  const options = { cwd, components: ['select'], skipInstall: true, path: 'src/shop' }
  const preview = await runAddPreview({ ...options, view: 'select.jsx' })
  await runAdd(options)
  const file = 'src/shop/select.jsx'
  expect(preview).toContain(await read(file))
  expect((await loadLock(cwd)).components.select.targets).toEqual({ 'src/components/ui/select.jsx': file })
  expect((await runView({ cwd, items: ['select'] }))[0].files[0].path).toBe(file)
  await runApply({ cwd, style: 'nova', rtl: true, cssVariables: false, skipInstall: true })
  expect(await read('src/shop/direction.jsx')).toContain("defaultDirection = 'rtl'")
  await runAdd({ cwd, components: ['select-demo'], skipInstall: true })
  expect(await read('src/examples/select-demo.jsx')).toMatch(/from ['"]\.\.\/shop\/select['"]/)
  expect((await runDiff({ cwd })).changed).toEqual([])
  const before = await read(file)
  await write(file, 'edited')
  expect((await runUpdate({ cwd, skipInstall: true })).skipped).toContain('select')
  await runUpdate({ cwd, force: true, skipInstall: true })
  expect(await read(file)).toEqual(before)
  for (const file of await readdir(cwd, { recursive: true })) {
    expect(file).not.toMatch(/\.tsx?$/)
    if (/\.[cm]?jsx?$/.test(file)) parse(await read(file), { sourceType: 'module', plugins: ['jsx'] })
  }
  expect((await runDoctor(cwd)).issues.filter(issue => /tsconfig|alias|tailwind-content/.test(issue.code))).toEqual([])
  await runRemove({ cwd, entries: ['select'] })
  await expect(read(file)).rejects.toMatchObject({ code: 'ENOENT' })
})

it('detects a jsconfig project and respects its aliases, comments and private imports', async () => {
  await write('jsconfig.json', '{// existing\n"compilerOptions":{"paths":{"old/*":["./old/*"]}}}')
  await write('package.json', '{"imports":{"#ui/*":"./src/components/ui/*.jsx","#cn":"./src/lib/cn.js"}}')
  await runInit({ cwd, components: ['button-demo'], skipInstall: true })
  expect(await read('jsconfig.json')).toContain('// existing')
  expect(await read('jsconfig.json')).toContain('old/*')
  expect(await read('src/examples/button-demo.jsx')).toContain('#ui/button')
  expect(await read('src/components/ui/button.jsx')).toContain('#cn')
  await expect(runInit({ cwd, tsx: true, force: true, skipInstall: true })).rejects.toThrow('cannot be converted')
  await expect(read('tsconfig.json')).rejects.toMatchObject({ code: 'ENOENT' })
})

it('uses the existing TypeScript config in mixed projects and validates the option', async () => {
  await write('tsconfig.json', '{// existing\n"compilerOptions":{"strict":true}}')
  await main(['node', 'fictcn', '-c', cwd, 'init', '--no-tsx', '--skip-install', 'button'])
  expect(await read('tsconfig.json')).toContain('"allowJs": true')
  expect(await read('tsconfig.json')).toContain('// existing')
  expect(await read('src/components/ui/button.jsx')).toContain('<button')
  await write('fictcn.json', '{"tsx":"false"}')
  await expect(loadConfig(cwd)).rejects.toThrow('Field "tsx" must be a boolean')
})

it.each([true, false])('prevents an edited tsx flag from abandoning locked files (initial tsx=%s)', async tsx => {
  const options = { cwd, skipInstall: true }
  await runInit({ ...options, tsx })
  await runAdd({ ...options, components: ['button'], path: 'src/shop/submit.tsx' })
  const installed = 'src/shop/submit.' + (tsx ? 'tsx' : 'jsx')
  const before = await loadLock(cwd)
  const config = await loadConfig(cwd)
  await write(installed, '// Local edit\n' + await read(installed))
  await write('fictcn.json', JSON.stringify({ ...config, tsx: !tsx }))
  const message = /tsx.*src\/shop\/submit/
  await expect(runUpdate({ ...options, force: true })).rejects.toThrow(message)
  await expect(runAdd({ ...options, overwrite: true, components: ['button-demo'] })).rejects.toThrow(message)
  await expect(runInit({ ...options, force: true, reinstall: true })).rejects.toThrow(message)
  expect(await loadLock(cwd)).toEqual(before)
  expect(await read(installed)).toContain('// Local edit')
  await expect(read('src/components/ui/button.' + (tsx ? 'jsx' : 'tsx'))).rejects.toMatchObject({ code: 'ENOENT' })
  await write('fictcn.json', JSON.stringify(config))
  expect((await runDiff({ cwd })).changed).toContain('button')
})

it('rejects switching the output language for normal paths without confusing shipped JS or declarations', async () => {
  const options = { cwd, skipInstall: true }
  await runInit({ ...options, tsx: false, components: ['button', 'use-tanstack-chat'] })
  await runUpdate(options)
  expect((await runDiff({ cwd })).changed).toEqual([])
  await expect(runAdd({ ...options, config: { tsx: true }, components: ['button'] }))
    .rejects.toThrow(/tsx.*button\.jsx/)
  await expect(read('src/components/ui/button.tsx')).rejects.toMatchObject({ code: 'ENOENT' })
})
