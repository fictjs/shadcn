import { getBlocksDir, getExamplesDir } from '../core/layout'
import type { FictcnConfig } from '../core/types'
import { getInstallDependencies, renderRegistryEntryFiles } from './render'
import type { RegistryEntry } from './types'

function fileType(file: string, config: FictcnConfig) {
  if (file.endsWith('.css')) return 'registry:style'
  if (file.startsWith(getExamplesDir(config) + '/')) return 'registry:page'
  if (file.startsWith(getBlocksDir(config) + '/')) return 'registry:component'
  if (file.startsWith(config.libDir + '/hooks/')) return 'registry:hook'
  if (file.startsWith(config.libDir + '/')) return 'registry:lib'
  return 'registry:ui'
}

export function renderRegistryManifest(entry: RegistryEntry, config: FictcnConfig) {
  const files = renderRegistryEntryFiles(entry, config).map(file => {
    const type = fileType(file.relativePath.replaceAll('\\', '/'), config)
    return {
      path: file.relativePath,
      content: file.content,
      type,
      ...(type === 'registry:page' ? { target: file.relativePath } : {}),
    }
  })
  if (!files.length && !entry.bundle) throw new Error(`No files for ${entry.name}`)
  return {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name: entry.name,
    type: entry.bundle ? 'registry:item' : entry.example ? 'registry:example'
      : entry.type === 'block' ? 'registry:block'
        : entry.type === 'theme' ? 'registry:style' : files[0].type,
    description: entry.description,
    dependencies: getInstallDependencies(entry, config),
    registryDependencies: entry.registryDependencies,
    files,
  }
}
