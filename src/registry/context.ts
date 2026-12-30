import { projectSourcePath } from '../core/language'
import { getAliasImportBase, getAliasPathTarget, getBlocksDir, getComponentsRoot, getExamplesDir, getThemesDir } from '../core/layout'
import type { FictcnConfig } from '../core/types'
import { rewriteModuleSpecifiers } from '../../packages/registry/src/module-specifiers'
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
  return projectSourcePath(templatePath, config)
    .replaceAll('{{componentsDir}}', config.componentsDir)
    .replaceAll('{{componentRoot}}', getComponentsRoot(config))
    .replaceAll('{{blocksDir}}', getBlocksDir(config))
    .replaceAll('{{examplesDir}}', getExamplesDir(config))
    .replaceAll('{{themesDir}}', getThemesDir(config))
    .replaceAll('{{libDir}}', config.libDir)
}

function toAliasImport(config: FictcnConfig, relativePath: string): string {
  const normalized = relativePath.replaceAll('\\', '/').replace(/\.[cm]?[jt]sx?$/, '')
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
    components: context.aliasFor(getComponentsRoot(context.config) + '/'),
    hooks: context.aliasFor(context.config.libDir + '/hooks/'),
    examples: context.aliasFor(getExamplesDir(context.config) + '/'),
    'components/blocks': context.aliasFor(getBlocksDir(context.config) + '/'),
    lib: context.aliasFor(context.config.libDir + '/'),
  }
  const moves = Object.entries(directories).filter(([dir, target]) => target !== '@/' + dir + '/')
  if (!moves.some(([dir]) => source.includes('@/' + dir + '/'))) return source
  return rewriteModuleSpecifiers(source, file, id => {
    const match = /^@\/(components\/ui|components\/blocks|components|hooks|examples|lib)\/([\w./-]+)$/.exec(id)
    if (match) {
      const destination = directories[match[1]!]
      if (!id.startsWith(destination)) return destination + match[2]!
    }
  })
}
