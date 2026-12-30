import type { RegistryConfig } from '../../packages/registry/src/namespace'
import type { Design, DesignOptions } from '../../packages/styles/src/design'
import type { StyleName } from '../../packages/styles/src'

export type FictcnStyle = 'tailwind-css-vars' | StyleName

export interface FictcnConfig {
  $schema?: string
  version: 1
  style: FictcnStyle
  design?: Design
  cssVariables?: boolean
  tsx?: boolean
  componentsDir: string
  libDir: string
  css: string
  tailwindConfig: string
  registry: 'builtin' | string
  registries?: RegistryConfig
  registryItems?: Record<string, string>
  aliases: {
    base: string
  }
}

export interface LockEntry {
  name: string
  version: string
  source: string
  targets?: Record<string, string>
  installedAt: string
  files: Record<string, string>
}

export interface FictcnLock {
  $schema?: string
  version: 1
  registry: string
  components: Record<string, LockEntry>
  blocks: Record<string, LockEntry>
  themes: Record<string, LockEntry>
}

export interface InitOptions extends DesignOptions {
  cssVariables?: boolean
  tsx?: boolean
  template?: 'kit' | 'vite' | 'start'
  monorepo?: boolean
  name?: string
  components?: string[]
  reinstall?: boolean
  silent?: boolean
  cwd?: string
  force?: boolean
  skipInstall?: boolean
  dryRun?: boolean
}

export interface WriteFileResult {
  path: string
  changed: boolean
  created: boolean
}

export interface AddResult {
  added: string[]
  skipped: string[]
  updated: string[]
}
