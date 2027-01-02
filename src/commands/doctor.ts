import { createRequire } from 'node:module'
import path from 'node:path'

import { parse, type ParseError } from 'jsonc-parser'
import colors from 'picocolors'
import semver from 'semver'

import { CONFIG_FILE, DEFAULT_CONFIG, DEV_DEPENDENCIES, LOCK_FILE, RUNTIME_DEPENDENCIES } from '../core/constants'
import { loadConfig, loadLock } from '../core/config'
import { exists, readJsonFile, readTextIfExists, resolvePathWithinRoot } from '../core/io'
import { projectLanguageConfig, projectSourcePath } from '../core/language'
import type { FictcnConfig } from '../core/types'
import { getAliasPathKey, getAliasPathTarget, getExamplesDir, getTailwindContentGlobs, getTsconfigTarget } from '../core/layout'
import { packageImports } from '../registry/package-imports'
import { rewriteModuleSpecifiers } from '../../packages/registry/src/module-specifiers'
import { publicRegistry } from '../registry/addresses'
import { findPackageRoot, findProjectRoot } from '../core/project'

const FICT_MINIMUM = '0.40.0'
const NATIVE_NODE_MINIMUM = '22.18.0'
const COMPILER_PACKAGES = ['@fictjs/compiler', '@fictjs/vite-plugin', '@fictjs/webpack-plugin']
const BUILTIN_MINIMUMS = {
  fict: FICT_MINIMUM,
  '@fictjs/runtime': FICT_MINIMUM,
  '@fictjs/compiler': FICT_MINIMUM,
  '@fictjs/ssr': FICT_MINIMUM,
  '@fictjs/vite-plugin': '0.40.1',
  '@fictjs/webpack-plugin': FICT_MINIMUM,
  '@fictjs/hooks': '0.32.0',
  '@fictjs/radix-ui': '0.5.0',
}

export interface DoctorIssue {
  level: 'error' | 'warning'
  code: string
  message: string
}

export interface DoctorResult {
  ok: boolean
  issues: DoctorIssue[]
}

// A compatible range like ^0.40.0 can still have the affected plugin locked.
// Resolve from the app without loading the plugin or assuming a flat node_modules.
async function installedVitePluginVersion(manifest: string) {
  try {
    const entry = createRequire(manifest).resolve('@fictjs/vite-plugin')
    const root = await findPackageRoot(path.dirname(entry))
    const pkg = await readJsonFile<{ name: string; version: string }>(path.join(root, 'package.json'))
    return pkg.name === '@fictjs/vite-plugin' ? semver.valid(pkg.version) : null
  } catch {
    // Doctor also runs before the first install.
    return null
  }
}

// When a project deliberately omits the TypeScript fallback alias, verify
// the actual imports in the installed graph before accepting that setup.
async function usesPrivateImports(root: string, alias: string, config: FictcnConfig) {
  const resolve = await packageImports(root, config.tsx)
  if (!resolve) return false
  const lock = await loadLock(root)
  const files = new Set(['cn.ts', 'variants.ts'].map(file => projectSourcePath(config.libDir + '/' + file, config)))
  for (const group of [lock.components, lock.blocks]) {
    for (const entry of Object.values(group)) {
      for (const file of Object.keys(entry.files)) {
        if (/\.[cm]?[jt]sx?$/.test(file)) files.add(file)
      }
    }
  }
  const privateIds = new Set([...files].map(resolve))
  let used = false
  for (const file of files) {
    const content = await readTextIfExists(resolvePathWithinRoot(root, file))
    if (!content || !content.includes(alias) && !content.includes('#')) continue
    let unresolved = false
    rewriteModuleSpecifiers(content, file, id => {
      if (privateIds.has(id)) used = true
      else if (id.startsWith(alias) || id.startsWith('#')) unresolved = true
      return undefined
    })
    if (unresolved) return false
  }
  return used
}

export async function runDoctor(cwd = process.cwd()): Promise<DoctorResult> {
  const projectRoot = await findProjectRoot(cwd)
  const issues: DoctorIssue[] = []
  const configPath = path.resolve(projectRoot, CONFIG_FILE)
  let config = { ...DEFAULT_CONFIG }

  if (!(await exists(configPath))) {
    issues.push({
      level: 'error',
      code: 'missing-config',
      message: 'fictcn.json is missing. Run `fictcn init` first.',
    })
  } else {
    try {
      config = await loadConfig(projectRoot)
    } catch (error) {
      issues.push({
        level: 'error',
        code: 'invalid-config',
        message: error instanceof Error ? error.message : String(error),
      })

      printIssues(issues)
      return {
        ok: false,
        issues,
      }
    }
  }

  if (config.registry !== 'builtin') {
    issues.push({
      level: 'warning',
      code: 'remote-registry',
      message: `Using remote registry ${publicRegistry(config.registry)}. Ensure network access and a compatible registry index for add/diff/update commands.`,
    })

    try {
      const registryUrl = new URL(config.registry)
      if (registryUrl.protocol === 'file:') {
        issues.push({
          level: 'warning',
          code: 'file-registry',
          message:
            'Using a local file:// registry. Ensure the registry path is trusted and controlled by your team.',
        })
      }
    } catch {
      // ignore parse errors; config validation handles invalid registry formats
    }

    if (readBooleanEnv('FICTCN_ALLOW_CROSS_ORIGIN_REGISTRY_FILES', false)) {
      issues.push({
        level: 'warning',
        code: 'cross-origin-registry-files',
        message:
          'FICTCN_ALLOW_CROSS_ORIGIN_REGISTRY_FILES is enabled. HTTP registries may fetch template files from other origins.',
      })
    }
  }

  const languageConfig = await projectLanguageConfig(projectRoot, config.tsx)
  const tsconfigRaw = await readTextIfExists(path.resolve(projectRoot, languageConfig))
  if (!tsconfigRaw) {
    issues.push({
      level: 'error',
      code: 'missing-tsconfig',
      message: languageConfig + ' is missing.',
    })
  } else {
    try {
      const parseErrors: ParseError[] = []
      const parsed = parse(tsconfigRaw, parseErrors, {
        allowTrailingComma: true,
        disallowComments: false,
      })

      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || parseErrors.length > 0) {
        throw new Error('invalid-tsconfig-jsonc')
      }

      const tsconfig = parsed as {
        compilerOptions?: {
          baseUrl?: string
          paths?: Record<string, string[]>
        }
      }
      const aliasPathKey = getAliasPathKey(config.aliases.base)
      const baseUrl = tsconfig.compilerOptions?.baseUrl
      const aliasPathTarget = getTsconfigTarget(getAliasPathTarget(config), baseUrl)
      const alias = tsconfig.compilerOptions?.paths?.[aliasPathKey]
      const matches = alias?.some(value =>
        value === aliasPathTarget || (baseUrl !== undefined && path.posix.normalize(value) === path.posix.normalize(aliasPathTarget)),
      )
      const privateImports = !matches && await usesPrivateImports(
        projectRoot, aliasPathKey.slice(0, -1), config,
      ).catch(() => false)
      if (!matches && !privateImports) {
        issues.push({
          level: 'error',
          code: 'alias-paths',
          message: `${languageConfig.split('.')[0]} paths is missing ${aliasPathKey} -> ${aliasPathTarget} alias.`,
        })
      }
    } catch {
      issues.push({
        level: 'warning',
        code: 'tsconfig-parse',
        message: `Could not parse ${languageConfig} to validate alias setup.`,
      })
    }
  }

  const globalsCss = await readTextIfExists(path.resolve(projectRoot, config.css))
  if (!globalsCss) {
    issues.push({
      level: 'error',
      code: 'missing-globals-css',
      message: `Missing base CSS file at ${config.css}.`,
    })
  } else if (!globalsCss.includes('@fictcn tokens:start')) {
    issues.push({
      level: 'warning',
      code: 'missing-css-tokens',
      message: 'Base CSS does not include the generated token block.',
    })
  }

  const tailwindConfig = await readTextIfExists(path.resolve(projectRoot, config.tailwindConfig))
  if (!tailwindConfig) {
    issues.push({
      level: 'error',
      code: 'missing-tailwind-config',
      message: `Missing Tailwind config at ${config.tailwindConfig}.`,
    })
  } else {
    const hasExamples = await exists(path.resolve(projectRoot, getExamplesDir(config)))
    const missingContentGlobs = getTailwindContentGlobs(config, hasExamples).filter(glob => {
      return !(tailwindConfig.includes(`'${glob}'`) || tailwindConfig.includes(`"${glob}"`))
    })
    if (missingContentGlobs.length > 0) {
      issues.push({
        level: 'warning',
        code: 'tailwind-content',
        message: `Tailwind content globs are missing: ${missingContentGlobs.join(', ')}.`,
      })
    }
    if (!tailwindConfig.includes('tailwindcss-animate')) {
      issues.push({
        level: 'warning',
        code: 'tailwind-plugin',
        message: 'tailwindcss-animate plugin is missing from tailwind config.',
      })
    }
  }

  const packageJsonPath = path.resolve(projectRoot, 'package.json')
  if (await exists(packageJsonPath)) {
    try {
      const packageJson = await readJsonFile<{
        dependencies?: Record<string, string>
        devDependencies?: Record<string, string>
        peerDependencies?: Record<string, string>
      }>(packageJsonPath)

      const dependencies = {
        ...(packageJson.peerDependencies ?? {}),
        ...(packageJson.dependencies ?? {}),
        ...(packageJson.devDependencies ?? {}),
      }

      for (const dependency of RUNTIME_DEPENDENCIES) {
        if (!dependencies[dependency]) {
          issues.push({
            level: 'error',
            code: 'missing-dependency',
            message: `Missing dependency ${dependency}.`,
          })
        }
      }

      const tailwind = dependencies.tailwindcss
      if (
        tailwind && semver.validRange(tailwind) && semver.subset(tailwind, '^4.0.0') &&
        globalsCss && /^\s*@tailwind\s+(?:base|components|utilities)\s*;/m.test(globalsCss) &&
        !/^\s*@import\s+['"]tailwindcss(?:\/[^'"]+)?['"]/m.test(globalsCss)
      ) {
        issues.push({
          level: 'warning',
          code: 'legacy-tailwind-css',
          message: `Tailwind 4 needs @import "tailwindcss" and @config for ${config.tailwindConfig} in ${config.css}. Run fictcn init for an unmodified scaffold or merge the directives manually.`,
        })
      }

      if (config.registry === 'builtin') {
        if (!dependencies.fict) {
          issues.push({
            level: 'error',
            code: 'missing-dependency',
            message: `Generated components import fict directly. Install fict@^${FICT_MINIMUM} in this project.`,
          })
        }

        // The CLI runs on Node 22.13, but package managers can skip the native
        // compiler on older Node versions even when installation succeeds.
        const usesNativeCompiler = COMPILER_PACKAGES.some(name => {
          const range = dependencies[name]
          return range && semver.validRange(range) && semver.subset(range, `^${FICT_MINIMUM}`)
        })
        if (usesNativeCompiler && semver.lt(process.versions.node, NATIVE_NODE_MINIMUM)) {
          issues.push({
            level: 'error',
            code: 'incompatible-node',
            message: `Fict's native compiler requires Node.js >=${NATIVE_NODE_MINIMUM}. Found ${process.versions.node}. Upgrade Node.js and reinstall dependencies with optional packages enabled.`,
          })
        }

        for (const [name, minimum] of Object.entries(BUILTIN_MINIMUMS)) {
          const declared = dependencies[name]
          // Workspace protocols, local paths and tags do not identify a semver range.
          if (!declared || !semver.validRange(declared)) continue
          const installed = name === '@fictjs/vite-plugin' ? await installedVitePluginVersion(packageJsonPath) : null
          const outdated = installed && semver.lt(installed, minimum)
          if (outdated || !semver.intersects(declared, `>=${minimum}`)) {
            const detail = outdated
              ? `Version ${installed} is installed. Update the plugin and reinstall dependencies.`
              : `Found ${declared}.`
            issues.push({
              level: 'error',
              code: 'incompatible-dependency',
              message: `The built-in registry requires ${name} >=${minimum}. ${detail}`,
            })
          }
        }
      }

      for (const dependency of DEV_DEPENDENCIES) {
        if (!dependencies[dependency]) {
          issues.push({
            level: 'warning',
            code: 'missing-dev-dependency',
            message: `Missing development dependency ${dependency}.`,
          })
        }
      }
    } catch (error) {
      issues.push({
        level: 'warning',
        code: 'package-json-parse',
        message: `Could not parse package.json to validate dependencies: ${
          error instanceof Error ? error.message : String(error)
        }`,
      })
    }
  }

  const lockPath = path.resolve(projectRoot, LOCK_FILE)
  if (await exists(lockPath)) {
    try {
      await loadLock(projectRoot)
    } catch (error) {
      issues.push({
        level: 'error',
        code: 'invalid-lock',
        message: error instanceof Error ? error.message : String(error),
      })
    }
  }

  printIssues(issues)

  return {
    ok: issues.every(issue => issue.level !== 'error'),
    issues,
  }
}

function printIssues(issues: DoctorIssue[]): void {
  if (issues.length === 0) {
    console.log(colors.green('Doctor check passed.'))
    return
  }

  for (const issue of issues) {
    const color = issue.level === 'error' ? colors.red : colors.yellow
    console.log(color(`[${issue.level}] ${issue.code}: ${issue.message}`))
  }
}

function readBooleanEnv(name: string, fallback: boolean): boolean {
  const raw = process.env[name]
  if (!raw) {
    return fallback
  }

  const normalized = raw.trim().toLowerCase()
  if (['1', 'true', 'yes', 'on'].includes(normalized)) {
    return true
  }
  if (['0', 'false', 'no', 'off'].includes(normalized)) {
    return false
  }

  return fallback
}
