import type { RegistryItem } from '../../packages/registry/src/schema'
import type { FictcnConfig } from '../core/types'

export type RegistryItemType = RegistryItem['type']
export type RegistryEntryType = 'ui-component' | 'block' | 'theme'

export interface TemplateContext {
  config: FictcnConfig
  imports: {
    cn: string
    variants: string
  }
  aliasFor: (relativePath: string) => string
  uiImport: (componentName: string) => string
}

export interface RegistryTemplateFile {
  path: string
  registryType?: RegistryItemType
  explicitTarget?: true
  iconPlaceholders?: true
  content: (context: TemplateContext) => string
}

export interface RegistryEntry {
  source?: string
  manifest?: string
  name: string
  version: string
  type: RegistryEntryType
  // Keep the portable type distinct from the three historical install/lock buckets.
  registryType?: RegistryItemType
  metadata?: Pick<RegistryItem, 'author' | 'docs' | 'categories' | 'extends' | 'meta' | 'css' | 'cssVars' | 'tailwind' | 'envVars'>
  baseConfig?: Record<string, unknown>
  font?: Extract<RegistryItem, { type: 'registry:font' }>['font']
  bundle?: true
  example?: true
  subtype?: 'hook' | 'lib'
  title?: string
  description: string
  dependencies: string[]
  devDependencies?: string[]
  designDependencies?: (design: NonNullable<FictcnConfig['design']>) => string[]
  registryDependencies: string[]
  files: RegistryTemplateFile[]
}
