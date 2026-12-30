import path from 'node:path'

import type { FictcnConfig } from './types'

export function getAliasPathKey(baseAlias: string): string {
  const normalized = normalizeRelativePath(baseAlias).replace(/\/+$/, '')
  return normalized.endsWith('/*') ? normalized : `${normalized}/*`
}

export function getAliasImportBase(baseAlias: string): string {
  const key = getAliasPathKey(baseAlias)
  return key.slice(0, -2)
}

export function getAliasPathTarget(config: FictcnConfig): string {
  return shouldUseSrcAliasTarget(config) ? 'src/*' : '*'
}

// TS 7 removed baseUrl. Use explicit relative paths, respecting a legacy project's baseUrl.
export function getTsconfigTarget(target: string, baseUrl = '.'): string {
  const relative = path.posix.relative(baseUrl.replaceAll('\\', '/'), target)
  return relative.startsWith('../') ? relative : `./${relative}`
}

export function getTailwindContentGlobs(config: FictcnConfig, includeExamples = true): string[] {
  const directories = [config.componentsDir, getBlocksDir(config), config.libDir]
  if (includeExamples) directories.push(getExamplesDir(config))
  const extensions = config.tsx === false ? 'js,jsx' : 'ts,tsx'
  return Array.from(new Set(directories.map(directory => `./${normalizeRelativePath(directory)}/**/*.{${extensions}}`)))
}

export function getComponentsRoot(config: FictcnConfig): string {
  const normalizedComponentsDir = normalizeRelativePath(config.componentsDir)
  const baseDir = normalizedComponentsDir.endsWith('/ui')
    ? path.posix.dirname(normalizedComponentsDir)
    : normalizedComponentsDir
  return baseDir
}

export function getBlocksDir(config: FictcnConfig): string {
  return `${getComponentsRoot(config)}/blocks`
}

export function getExamplesDir(config: FictcnConfig): string {
  const directory = path.posix.dirname(getBlocksDir(config))
  const root = path.posix.basename(directory) === 'components' ? path.posix.dirname(directory) : directory
  return path.posix.join(root, 'examples')
}

export function getThemesDir(config: FictcnConfig): string {
  const normalizedCssPath = normalizeRelativePath(config.css)
  const stylesDir = path.posix.dirname(normalizedCssPath)
  return `${stylesDir}/themes`
}

function shouldUseSrcAliasTarget(config: FictcnConfig): boolean {
  return [config.componentsDir, config.libDir].every(isSrcScopedPath)
}

function isSrcScopedPath(value: string): boolean {
  const normalized = normalizeRelativePath(value)
  return normalized === 'src' || normalized.startsWith('src/')
}

function normalizeRelativePath(value: string): string {
  return value.trim().replaceAll('\\', '/').replace(/^\.\/+/, '').replace(/\/+$/, '')
}
