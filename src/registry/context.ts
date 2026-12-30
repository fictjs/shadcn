import { getAliasImportBase, getAliasPathTarget, getBlocksDir, getComponentsRoot, getExamplesDir, getThemesDir } from '../core/layout'
import type { FictcnConfig } from '../core/types'
import { rewriteModuleSpecifiers } from './module-specifiers'
import type { TemplateContext } from './types'

export function createTemplateContext(config: FictcnConfig): TemplateContext {
  return {
    config,
    imports: {
      cn: toAliasImport(config, `${config.libDir}/cn`),
      variants: toAliasImport(config, `${config.libDir}/variants`),
    },
    aliasFor: (relativePath: string) => toAliasImport(config, relativePath),
    uiImport: (componentName: string) => toAliasImport(config, `${config.componentsDir}/${componentName}`),
  }
}

export function resolveTemplatePath(templatePath: string, config: FictcnConfig): string {
  return templatePath
    .replaceAll('{{componentsDir}}', config.componentsDir)
    .replaceAll('{{componentRoot}}', getComponentsRoot(config))
    .replaceAll('{{blocksDir}}', getBlocksDir(config))
    .replaceAll('{{examplesDir}}', getExamplesDir(config))
    .replaceAll('{{themesDir}}', getThemesDir(config))
    .replaceAll('{{libDir}}', config.libDir)
}

function toAliasImport(config: FictcnConfig, relativePath: string): string {
  const normalized = relativePath.replaceAll('\\', '/').replace(/\.tsx?$/, '')
  const shouldStripSrcPrefix = getAliasPathTarget(config) === 'src/*'
  const withoutSrc = shouldStripSrcPrefix && normalized.startsWith('src/') ? normalized.slice(4) : normalized
  const base = getAliasImportBase(config.aliases.base)

  if (withoutSrc.length === 0) return base
  return `${base}/${withoutSrc}`
}

// Public manifests contain the default project's paths. Rewrite only module
// specifiers in the Fict registry namespaces, leaving data and packages alone.
export function remapRegistryImports(source: string, context: TemplateContext, file = 'example.tsx'): string {
  if (!source.includes('@/')) return source
  const directories: Record<string, string> = {
    'components/ui': context.uiImport(''),
    'components/blocks': context.aliasFor(getBlocksDir(context.config) + '/'),
    lib: context.aliasFor(context.config.libDir + '/'),
  }
  if (Object.entries(directories).every(([dir, target]) => target === '@/' + dir + '/')) return source
  return rewriteModuleSpecifiers(source, file, id => {
    const match = /^@\/(components\/ui|components\/blocks|lib)\/([\w./-]+)$/.exec(id)
    if (match) return directories[match[1]!] + match[2]!
  })
}
