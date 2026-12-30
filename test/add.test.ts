import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { runAdd } from '../src/commands/add'
import { runInit } from '../src/commands/init'
import { loadLock } from '../src/core/config'
import { listBuiltinComponentNames } from '../src/registry'
import { LOCK_FILE } from '../src/core/constants'

describe('runAdd', () => {
  it('resolves a mixed install once and tracks each kind in its lock section', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-add-mixed-'))
    await writeFile(path.join(cwd, 'package.json'), '{}')
    await runInit({ cwd, skipInstall: true })
    const components = ['button', 'auth/login-form', 'button-group-example', 'theme-slate', 'button']
    const options = { cwd, components, skipInstall: true }
    const preview = await runAdd({ ...options, dryRun: true })
    expect(new Set(preview.added).size).toBe(preview.added.length)
    expect(preview.added).toEqual(expect.arrayContaining(components))
    const result = await runAdd(options)
    expect(result).toEqual(preview)
    const lock = await loadLock(cwd)
    expect(lock.components['button-group-example']).toBeDefined()
    expect(lock.components.button).toBeDefined()
    expect(Object.keys(lock.blocks)).toEqual(['auth/login-form'])
    expect(Object.keys(lock.themes)).toEqual(['theme-slate'])
    expect(await readFile(path.join(cwd, 'src/styles/globals.css'), 'utf8')).toContain('themes/theme-slate.css')
    expect((await runAdd(options)).updated).toEqual(preview.added)
  })

  it('installs all supporting components without also writing example apps, blocks or themes', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-add-ui-'))
    await writeFile(path.join(cwd, 'package.json'), '{}')
    const result = await runAdd({ cwd, components: [], all: true, skipInstall: true })
    expect(new Set(result.added)).toEqual(new Set(listBuiltinComponentNames()))
    const lock = await loadLock(cwd)
    expect(lock.themes).toEqual({})
    expect(lock.blocks).toEqual({})
    expect(Object.keys(lock.components).length).toBe(listBuiltinComponentNames().length)
  })

  it('checks every requested name before writing a partial set', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-add-check-'))
    await writeFile(path.join(cwd, 'package.json'), '{}')
    await expect(runAdd({ cwd, components: ['button', 'missing'], skipInstall: true })).rejects.toThrow('missing')
    await expect(readFile(path.join(cwd, 'src/components/ui/button.tsx'))).rejects.toMatchObject({ code: 'ENOENT' })
  })

  it('resolves registry dependencies and writes lock entries', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-add-'))
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(path.join(cwd, 'tsconfig.json'), '{"compilerOptions":{}}\n', 'utf8')

    await runInit({ cwd, skipInstall: true })
    const result = await runAdd({ cwd, components: ['dialog'], skipInstall: true })

    const dialog = await readFile(path.join(cwd, 'src/components/ui/dialog.tsx'), 'utf8')
    const button = await readFile(path.join(cwd, 'src/components/ui/button.tsx'), 'utf8')
    const lockRaw = await readFile(path.join(cwd, LOCK_FILE), 'utf8')

    expect(dialog).toContain('export function Dialog(')
    expect(dialog).toContain("<DialogPrimitive.Root data-slot='dialog'")
    expect(dialog).toContain('<DialogPortal container={container} forceMount={props.forceMount}>')
    expect(dialog).toContain("from '@fictjs/radix-ui'")
    expect(button).toContain('buttonVariants')
    expect(result.added).toContain('dialog')
    expect(result.added).toContain('button')
    expect(lockRaw).toContain('"dialog"')
    expect(lockRaw).toContain('"button"')
  })

  it('skips conflicting component files without overwrite', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-add-conflict-'))
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(path.join(cwd, 'tsconfig.json'), '{"compilerOptions":{}}\n', 'utf8')

    await runInit({ cwd, skipInstall: true })
    await runAdd({ cwd, components: ['button'], skipInstall: true })

    await writeFile(path.join(cwd, 'src/components/ui/button.tsx'), 'user custom content\n', 'utf8')

    const result = await runAdd({ cwd, components: ['button'], skipInstall: true })

    expect(result.skipped).toContain('button')
  })

  it('does not create a lock file when every requested component is skipped', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-add-all-skipped-'))
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await mkdir(path.join(cwd, 'src/components/ui'), { recursive: true })
    await writeFile(path.join(cwd, 'src/components/ui/button.tsx'), 'custom button\n', 'utf8')

    const result = await runAdd({ cwd, components: ['button'], skipInstall: true })

    expect(result.skipped).toContain('button')
    await expect(readFile(path.join(cwd, LOCK_FILE), 'utf8')).rejects.toThrow()
  })

  it('fails fast when configured remote registry is unavailable', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-add-registry-'))
    await writeFile(path.join(cwd, 'package.json'), '{"name":"sandbox"}\n', 'utf8')
    await writeFile(path.join(cwd, 'tsconfig.json'), '{"compilerOptions":{}}\n', 'utf8')

    await runInit({ cwd, skipInstall: true })
    const configPath = path.join(cwd, 'fictcn.json')
    const configRaw = await readFile(configPath, 'utf8')
    const config = JSON.parse(configRaw) as Record<string, unknown>
    config.registry = 'http://127.0.0.1:1/registry'
    await writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`, 'utf8')

    await expect(runAdd({ cwd, components: ['button'], skipInstall: true })).rejects.toThrow('Failed to fetch registry')
  })
})
