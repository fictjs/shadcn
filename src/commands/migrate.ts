import { readFile } from 'node:fs/promises'
import { createInterface } from 'node:readline/promises'

import type { ImportMigration, MigrationIssue } from '../../packages/registry/src/transform'
import { loadConfig, loadLock, saveLock } from '../core/config'
import { CN_PACKAGE, CONFIG_FILE } from '../core/constants'
import { exists, hashContent, resolvePathWithinRoot, upsertTextFile } from '../core/io'
import { detectPackageManager, findProjectRoot, runPackageManagerInstall } from '../core/project'
import { createCnUtility } from '../core/templates'
import { runApply, type ApplyOptions } from './apply'

export const migrations = {
  cn: 'Use cn for class composition and Tailwind merging',
  radix: 'Use @fictjs/radix-ui for individual primitive namespaces',
  icons: 'Select a Fict component icon library',
  'base-color': 'Change the project base palette',
  rtl: 'Enable right-to-left layout and migrate application classes in an optional path',
}

export interface MigrateOptions {
  cwd?: string
  migration: string
  path?: string
  from?: string
  to?: string
  yes?: boolean
  dryRun?: boolean
  skipInstall?: boolean
  silent?: boolean
}

async function confirm(options: MigrateOptions) {
  if (options.yes || options.dryRun) return
  if (!process.stdin.isTTY) throw new Error('Use --yes to migrate non-interactively or --dry-run to preview.')
  const input = createInterface({ input: process.stdin, output: process.stdout })
  try {
    const answer = await input.question('Apply the ' + options.migration + ' migration? [y/N] ')
    if (!/^y(?:es)?$/i.test(answer.trim())) throw new Error('Migration cancelled.')
  } finally {
    input.close()
  }
}

const originalCn = `import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
`

async function sourceFiles(root: string, path?: string) {
  const { glob } = await import('tinyglobby')
  const pattern = path?.replaceAll('\\', '/') ?? '**/*.{ts,tsx,js,jsx,mjs,mts,cjs,cts}'
  if (!pattern || /^(?:!|\/|[a-z]:)/i.test(pattern) || pattern.split('/').includes('..')) {
    throw new Error('Choose a project-relative migration path or glob.')
  }
  const candidates = await glob(pattern, {
    cwd: root, onlyFiles: true, followSymbolicLinks: false, expandDirectories: true,
    ignore: ['**/node_modules/**', '**/.*/**', '**/dist/**', '**/build/**', '**/coverage/**', '**/storybook-static/**'],
  })
  return candidates.filter(file => /\.[cm]?[jt]sx?$/i.test(file) && !/\.d\.[cm]?ts$/.test(file)).sort()
}

async function migrateDirection(root: string, options: MigrateOptions) {
  const { transformDirection } = await import('../../packages/registry/src/transform')
  const lock = await loadLock(root)
  // The installer owns the physical coordinates of sheets, carousels and
  // other generated surfaces. Leave them to the design update below.
  const managed = new Set([...Object.values(lock.components), ...Object.values(lock.blocks)]
    .flatMap(entry => Object.keys(entry.files)))
  const writes = new Map<string, string>()
  for (const file of await sourceFiles(root, options.path)) {
    if (managed.has(file)) continue
    const current = await readFile(resolvePathWithinRoot(root, file), 'utf8')
    try {
      const content = transformDirection(current, true, file)
      if (content !== current) writes.set(file, content)
    } catch (error) {
      throw new Error('Unable to parse ' + file + '. ' + (error as Error).message, { cause: error })
    }
  }
  if (!options.silent) {
    for (const file of writes.keys()) console.log('  - ' + file)
    if (!writes.size) console.log('No application classes or menu sides to migrate.')
  }
  const initialized = await exists(resolvePathWithinRoot(root, CONFIG_FILE))
  if (initialized || writes.size) await confirm(options)
  const result = initialized
    ? await runApply({ cwd: root, rtl: true, dryRun: options.dryRun, silent: options.silent, skipInstall: options.skipInstall })
    : { files: [], dependencies: [] }
  if (!options.dryRun) {
    for (const [file, content] of writes) await upsertTextFile(root, file, content)
  }
  return { ...result, files: [...result.files, ...writes.keys()], unsupported: [] }
}

async function migrateImports(root: string, options: MigrateOptions, migration: ImportMigration) {
  if (options.from || options.to) throw new Error('Use --from and --to with icons or base-color.')
  const { transformRegistryImports } = await import('../../packages/registry/src/transform')
  const lock = await loadLock(root)
  const writes = new Map<string, string>()
  const unsupported: (MigrationIssue & { file: string })[] = []
  let changedLock = false
  for (const file of await sourceFiles(root, options.path)) {
    const current = await readFile(resolvePathWithinRoot(root, file), 'utf8')
    if (migration === 'cn' ? !/(?:clsx|tailwind-merge|cnfast)/.test(current) : !current.includes('@fictjs/')) continue
    let content: string
    if (migration === 'cn' && current.replaceAll('\r\n', '\n') === originalCn) {
      content = createCnUtility().replaceAll('\n', current.includes('\r\n') ? '\r\n' : '\n')
    } else {
      try {
        const result = transformRegistryImports(current, migration, file)
        content = result.content
        unsupported.push(...result.unsupported.map(issue => ({ file, ...issue })))
      } catch (error) {
        throw new Error('Unable to parse ' + file + '. ' + (error as Error).message, { cause: error })
      }
    }
    if (current === content) continue
    writes.set(file, content)
    for (const group of [lock.components, lock.blocks]) {
      for (const entry of Object.values(group)) {
        if (!Object.hasOwn(entry.files, file) || entry.files[file] !== hashContent(current)) continue
        entry.files[file] = hashContent(content)
        changedLock = true
      }
    }
  }
  const dependencies = writes.size ? [migration === 'cn' ? CN_PACKAGE : '@fictjs/radix-ui@^0.5.0'] : []
  if (!options.silent) {
    for (const issue of unsupported) console.warn(`${issue.file}:${issue.line} (${issue.module}) ${issue.reason}`)
    for (const file of writes.keys()) console.log('  - ' + file)
    if (dependencies.length) console.log('Required packages: ' + dependencies.join(', '))
    else console.log(unsupported.length ? 'No imports can be migrated automatically.' : 'No matching imports to migrate.')
  }
  if (writes.size && !options.dryRun) {
    await confirm(options)
    if (!options.skipInstall) {
      await runPackageManagerInstall(await detectPackageManager(root), root, dependencies, false, options.silent)
    }
    for (const [file, content] of writes) await upsertTextFile(root, file, content)
    if (changedLock) await saveLock(root, lock)
  }
  return { files: [...writes.keys()], unsupported, dependencies }
}

export async function runMigrate(options: MigrateOptions) {
  if (!Object.hasOwn(migrations, options.migration)) throw new Error('Unknown migration. Run fictcn migrate --list.')
  const root = await findProjectRoot(options.cwd ?? process.cwd())
  if (options.migration === 'cn' || options.migration === 'radix') return migrateImports(root, options, options.migration)
  if (options.migration === 'rtl' && options.path !== undefined) {
    if (options.from || options.to) throw new Error('Use --from and --to with icons or base-color.')
    return migrateDirection(root, options)
  }
  if (options.path) throw new Error('Project design migrations apply to the full project.')
  const config = await loadConfig(root)
  const flags: ApplyOptions = { cwd: root, dryRun: options.dryRun, silent: options.silent, skipInstall: options.skipInstall }
  if (options.migration === 'rtl') {
    if (options.from || options.to) throw new Error('Use --from and --to with icons or base-color.')
    flags.rtl = true
  } else {
    const key = options.migration === 'icons' ? 'iconLibrary' : 'baseColor'
    const previous = config.design?.[key] ?? (key === 'iconLibrary' ? 'lucide' : 'neutral')
    if (options.from && options.from !== previous) throw new Error('Expected ' + key + ' to be ' + options.from + ', found ' + previous + '.')
    if (!options.to) throw new Error('Specify the new value using --to.')
    Object.assign(flags, { [key]: options.to })
  }
  await confirm(options)
  const result = await runApply(flags)
  return { ...result, unsupported: [] }
}
