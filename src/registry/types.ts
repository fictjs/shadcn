import type { FictcnConfig } from '../core/types'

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
  content: (context: TemplateContext) => string
}

export interface RegistryEntry {
  source?: string
  name: string
  version: string
  type: RegistryEntryType
  bundle?: true
  example?: true
  subtype?: 'hook' | 'lib'
  title?: string
  description: string
  dependencies: string[]
  designDependencies?: (design: NonNullable<FictcnConfig['design']>) => string[]
  registryDependencies: string[]
  files: RegistryTemplateFile[]
}
