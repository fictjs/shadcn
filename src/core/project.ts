import { dirname, resolve } from 'node:path'
import spawn from 'cross-spawn'
import { assertPackageSpec } from './dependency'

import { exists } from './io'

export type PackageManager = 'pnpm' | 'npm' | 'yarn' | 'bun'

const LOCK_FILE_TO_PM: Array<{ lockFile: string; pm: PackageManager }> = [
  { lockFile: 'pnpm-lock.yaml', pm: 'pnpm' },
  { lockFile: 'package-lock.json', pm: 'npm' },
  { lockFile: 'yarn.lock', pm: 'yarn' },
  { lockFile: 'bun.lockb', pm: 'bun' },
  { lockFile: 'bun.lock', pm: 'bun' },
]

export async function findProjectRoot(startDir: string): Promise<string> {
  const initial = resolve(startDir)
  let current = initial

  while (true) {
    if (await exists(resolve(current, 'package.json'))) {
      return current
    }

    const parent = dirname(current)
    if (parent === current) {
      throw new Error(`Could not find package.json from ${initial}. Run this command inside a Node project.`)
    }
    current = parent
  }
}

export async function detectPackageManager(projectRoot: string): Promise<PackageManager> {
  for (const entry of LOCK_FILE_TO_PM) {
    if (await exists(resolve(projectRoot, entry.lockFile))) {
      return entry.pm
    }
  }

  const userAgent = process.env.npm_config_user_agent ?? ''
  if (userAgent.startsWith('pnpm/')) return 'pnpm'
  if (userAgent.startsWith('yarn/')) return 'yarn'
  if (userAgent.startsWith('bun/')) return 'bun'
  return 'npm'
}

export async function runPackageManagerInstall(
  pm: PackageManager,
  projectRoot: string,
  dependencies: string[],
  dev = false,
  silent = false,
): Promise<void> {
  if (dependencies.length === 0) return

  dependencies.forEach(assertPackageSpec)
  return runPackageManager(pm, projectRoot, buildInstallArgs(pm, dependencies, dev), silent, 'installation')
}

export async function installProject(pm: PackageManager, root: string, silent = false) {
  const args = pm === 'pnpm' ? ['install', '--ignore-workspace'] : ['install']
  return runPackageManager(pm, root, args, silent, 'installation')
}

export async function removeCliDependency(pm: PackageManager, projectRoot: string, silent = false) {
  return runPackageManager(pm, projectRoot, [pm === 'npm' ? 'uninstall' : 'remove', '@fictjs/shadcn'], silent, 'removal')
}

function runPackageManager(pm: PackageManager, projectRoot: string, args: string[], silent: boolean, operation: string) {
  return new Promise<void>((resolvePromise, rejectPromise) => {
    const child = spawn(pm, args, {
      cwd: projectRoot,
      stdio: silent ? ['ignore', 'ignore', 'inherit'] : 'inherit',
    })

    child.on('exit', code => {
      if (code === 0) {
        resolvePromise()
      } else {
        rejectPromise(new Error(`Dependency ${operation} failed: ${pm} ${args.join(' ')}`))
      }
    })

    child.on('error', error => {
      rejectPromise(error)
    })
  })
}

function buildInstallArgs(pm: PackageManager, dependencies: string[], dev: boolean): string[] {
  switch (pm) {
    case 'pnpm':
      return dev ? ['add', '-D', ...dependencies] : ['add', ...dependencies]
    case 'npm':
      return ['install', dev ? '--save-dev' : '--save', ...dependencies]
    case 'yarn':
      return ['add', dev ? '--dev' : '', ...dependencies].filter(Boolean)
    case 'bun':
      return ['add', dev ? '--dev' : '', ...dependencies].filter(Boolean)
    default:
      return ['install', ...dependencies]
  }
}
