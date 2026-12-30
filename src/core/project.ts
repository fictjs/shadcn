import { dirname, relative, resolve } from 'node:path'
import spawn from 'cross-spawn'
import { assertPackageSpec } from './dependency'

import { CONFIG_FILE } from './constants'
import { exists, readJsoncFile, resolvePathWithinRoot } from './io'

export type PackageManager = 'pnpm' | 'npm' | 'yarn' | 'bun'

const LOCK_FILE_TO_PM: Array<{ lockFile: string; pm: PackageManager }> = [
  { lockFile: 'pnpm-lock.yaml', pm: 'pnpm' },
  { lockFile: 'package-lock.json', pm: 'npm' },
  { lockFile: 'yarn.lock', pm: 'yarn' },
  { lockFile: 'bun.lockb', pm: 'bun' },
  { lockFile: 'bun.lock', pm: 'bun' },
]

export async function findPackageRoot(startDir: string): Promise<string> {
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

interface WorkspacePackage {
  name?: string
  workspaces?: string[] | { packages?: string[] }
  fictcn?: { ui?: string }
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}

async function manifest(root: string): Promise<WorkspacePackage> {
  const file = resolvePathWithinRoot(root, 'package.json')
  return (await readJsoncFile<WorkspacePackage>(file).catch(() => null)) ?? {}
}

// Only route through declared package directories or their direct children.
// An unrelated enclosing workspace must never silently take ownership.
function includesPackage(pkg: WorkspacePackage, root: string, child: string) {
  const list = Array.isArray(pkg.workspaces) ? pkg.workspaces : pkg.workspaces?.packages
  if (!Array.isArray(list)) return false
  const name = relative(root, child).replaceAll('\\', '/')
  return Boolean(name) && (list.includes(name) || list.includes(dirname(name).replaceAll('\\', '/') + '/*'))
}

async function parentWorkspace(root: string) {
  const parent = await findPackageRoot(dirname(root)).catch(() => null)
  if (!parent || parent === root) return
  const pkg = await manifest(parent)
  if (includesPackage(pkg, parent, root)) return { root: parent, pkg }
}

export async function findProjectRoot(startDir: string): Promise<string> {
  const local = await findPackageRoot(startDir)
  if (await exists(resolve(local, CONFIG_FILE))) return local
  const member = await manifest(local)
  const workspace = member.fictcn?.ui !== undefined ? { root: local, pkg: member } : await parentWorkspace(local)
  const ui = workspace?.pkg.fictcn?.ui
  if (!workspace || ui === undefined) return local
  const { root, pkg } = workspace
  if (typeof ui !== 'string' || !ui) throw new Error('Expected a workspace package path in package.json#fictcn.ui.')
  const target = resolvePathWithinRoot(root, ui)
  if (!includesPackage(pkg, root, target) || !await exists(resolvePathWithinRoot(target, CONFIG_FILE))) {
    throw new Error('package.json#fictcn.ui must reference a workspace with a fictcn.json file.')
  }
  const { name } = await manifest(target)
  if (!name) throw new Error('The shared UI workspace must have a package name.')
  if (local !== root && !member.dependencies?.[name] && !member.devDependencies?.[name]) return local
  return target
}

export async function detectPackageManager(projectRoot: string): Promise<PackageManager> {
  const root = resolve(projectRoot)
  for (const directory of [root, (await parentWorkspace(root))?.root]) {
    if (!directory) continue
    for (const entry of LOCK_FILE_TO_PM) {
      if (await exists(resolve(directory, entry.lockFile))) return entry.pm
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
  const args = buildInstallArgs(pm, dependencies, dev)
  // Only opt into a root add when the selected package is itself the pnpm
  // root. A shared UI package gets its own dependencies, even in a monorepo.
  if (pm === 'pnpm' && await exists(resolvePathWithinRoot(projectRoot, 'pnpm-workspace.yaml'))) {
    args.splice(1, 0, '--workspace-root')
  }
  return runPackageManager(pm, projectRoot, args, silent, 'installation')
}

export async function installProject(pm: PackageManager, root: string, silent = false, workspace = false) {
  const args = pm === 'pnpm' && !workspace ? ['install', '--ignore-workspace'] : ['install']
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
