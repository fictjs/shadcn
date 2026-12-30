import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { afterEach, beforeEach, expect, it } from 'vitest'

import { runAdd, runAddPreview, runApply, runDiff, runInit, runUpdate, runView } from '../src'
import { runDoctor } from '../src/commands/doctor'
import { packageImports } from '../src/registry/package-imports'

let cwd: string
const read = (file: string) => readFile(path.join(cwd, file), 'utf8')
const declare = (imports: Record<string, unknown>) =>
  writeFile(path.join(cwd, 'package.json'), JSON.stringify({ type: 'module', imports }))
const defaults = {
  '#components/*': './src/components/*.tsx',
  '#lib/*': './src/lib/*.ts',
  '#charts': './src/lib/charts/index.tsx',
  '#cx': './src/lib/cn.ts',
}
beforeEach(async () => {
  cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-imports-'))
  await declare(defaults)
})
afterEach(async () => { await rm(cwd, { recursive: true, force: true }) })

it('uses private imports consistently across view, preview, installation, style changes, diff and update', async () => {
  const options = { cwd, components: ['button-group-example', 'chart-area-default'], skipInstall: true }
  const chart = 'src/components/ui/chart.tsx'
  const example = 'src/examples/button-group-example.tsx'
  const preview = await runAddPreview({ ...options, view: 'chart.tsx' })
  const view = await runView({ cwd, items: ['chart'] })
  expect(preview).toContain('from "#charts"')
  expect(preview).toContain('from "#cx"')
  expect(await readdir(cwd)).toEqual(['package.json'])
  await runInit(options)
  expect(await read(chart)).toBe(view[0]!.files[0]!.content)
  expect(await read(example)).toContain("from '#components/ui/tooltip'")
  expect(await read(example)).toContain("from '#components/ui/button'")
  expect(await read('src/components/ui/select.tsx')).toContain('from "#lib/component-icons"')
  await runApply({ cwd, style: 'nova', skipInstall: true })
  expect(await read(chart)).toContain('from "#charts"')
  expect((await runDiff({ cwd })).changed).toEqual([])
  await rm(path.join(cwd, example))
  await runUpdate({ cwd, skipInstall: true })
  expect(await read(example)).toContain("from '#components/ui/tooltip'")
  expect((await runDiff({ cwd })).changed).toEqual([])
})

it('prefers the actual relocated file and handles partial aliases', async () => {
  await declare({ '#action/*': './src/controls/*.tsx', '#ui/*': './src/components/ui/*.tsx' })
  const options = { cwd, skipInstall: true }
  await runAdd({ ...options, components: ['button'], path: 'src/controls/action.tsx' })
  await runAdd({ ...options, components: ['button-demo'] })
  expect(await read('src/examples/button-demo.tsx')).toContain("from '#action/action'")
  expect(await read('src/controls/action.tsx')).toContain("from '@/lib/cn'")
  expect((await runDiff({ cwd })).changed).toEqual([])
})

it('never picks a shadowed, blocked or external mapping', async () => {
  await declare({
    '#lib/*': './src/lib/*.ts',
    '#lib/cn': null,
    '#lib/runtime/*': { node: './src/server/*.ts', default: './src/lib/runtime/*.ts' },
    '#lib/external': 'external',
    '#bad/*': './../outside/*.ts',
    '#/invalid/*': './src/other/*.ts',
    '#hooks/*': './src/lib/hooks/*.ts',
  })
  const resolve = (await packageImports(cwd))!
  expect(resolve('src/lib/cn.ts')).toBeUndefined()
  expect(resolve('src/lib/external.ts')).toBeUndefined()
  expect(resolve('src/lib/runtime/events.ts')).toBeUndefined()
  expect(resolve('../outside/cn.ts')).toBeUndefined()
  expect(resolve('src/other/cn.ts')).toBeUndefined()
  expect(resolve('src/lib/hooks/use-chat.ts')).toBe('#hooks/use-chat')
  expect(resolve('src/lib/variants.ts')).toBe('#lib/variants')
})

it('only exposes TS extensions when the project enables them', async () => {
  await declare({ '#src/*': './src/*' })
  const file = 'src/components/ui/button.tsx'
  expect((await packageImports(cwd))!(file)).toBeUndefined()
  const set = (compilerOptions: object) => writeFile(path.join(cwd, 'tsconfig.json'), JSON.stringify({ compilerOptions }))
  await set({ moduleResolution: 'Bundler', allowImportingTsExtensions: true })
  expect((await packageImports(cwd))!(file)).toBe('#src/components/ui/button.tsx')
  await set({ moduleResolution: 'Node', allowImportingTsExtensions: true })
  expect(await packageImports(cwd)).toBeUndefined()
  await set({ resolvePackageJsonImports: false })
  expect(await packageImports(cwd)).toBeUndefined()
})

it('accepts a private-only project and diagnoses unresolved aliases in actual installed imports', async () => {
  await runInit({ cwd, components: ['button-demo'], skipInstall: true, silent: true })
  await writeFile(path.join(cwd, 'tsconfig.json'), '{"compilerOptions":{"moduleResolution":"Bundler"}}')
  const aliasError = async () => (await runDoctor(cwd)).issues.some(issue => issue.code === 'alias-paths')
  expect(await aliasError()).toBe(false)
  const file = 'src/examples/button-demo.tsx'
  const original = await read(file)
  await writeFile(path.join(cwd, file), original + '\n// import "@/lib/legacy"\n')
  expect(await aliasError()).toBe(false)
  await writeFile(path.join(cwd, file), original.replace('#components/', '@/components/'))
  expect(await aliasError()).toBe(true)
  await writeFile(path.join(cwd, file), original)
  await declare({ '#cx': './src/lib/cn.ts' })
  expect(await aliasError()).toBe(true)
})
