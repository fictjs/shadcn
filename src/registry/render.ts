import type { FictcnConfig } from '../core/types'
import { renderStyleGroups } from '../core/styles'
import { hashContent } from '../core/io'
import { ensureTrailingNewline } from '../core/text'
import { createTemplateContext, resolveTemplatePath } from './context'
import type { RegistryDestinations } from './destinations'
import { getBuiltinComponent } from './index'
import type { RegistryEntry } from './types'

export interface RenderedRegistryFile {
  component: string
  relativePath: string
  originalPath?: string
  content: string
  hash: string
}

export function getInstallDependencies(entry: RegistryEntry, config: FictcnConfig): string[] {
  return [...entry.dependencies, ...(entry.designDependencies?.(config.design ?? {}) ?? [])]
}

export function renderComponentFiles(componentName: string, config: FictcnConfig): RenderedRegistryFile[] {
  const component = getBuiltinComponent(componentName)
  if (!component) {
    throw new Error(`Unknown registry component: ${componentName}`)
  }

  return renderRegistryEntryFiles(component, config)
}

export function renderRegistryEntryFiles(entry: RegistryEntry, config: FictcnConfig, destinations?: RegistryDestinations): RenderedRegistryFile[] {
  const context = createTemplateContext(config)

  return entry.files.map(file => {
    const originalPath = resolveTemplatePath(file.path, config)
    const relativePath = destinations?.files.get(originalPath) ?? originalPath
    let source = file.content(context)
    if (destinations) source = destinations.rewrite(originalPath, source)
    if (config.design?.rtl && file.path === '{{componentsDir}}/direction.tsx') {
      source = source.replace("const defaultDirection: TextDirection = 'ltr'", "const defaultDirection: TextDirection = 'rtl'")
    }
    const content = ensureTrailingNewline(
      file.path.startsWith('{{componentsDir}}/') && relativePath.endsWith('.tsx') && entry.type === 'ui-component' && !entry.example
        ? renderStyleGroups(source, config.style) : source,
    )
    return {
      component: entry.name,
      ...(relativePath !== originalPath && { originalPath }),
      relativePath,
      content,
      hash: hashContent(content),
    }
  })
}
