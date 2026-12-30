import { registryItemSchemaUrl } from '../../packages/registry/src/urls'
import { getBlocksDir, getExamplesDir } from '../core/layout'
import type { FictcnConfig } from '../core/types'
import type { RegistryDestinations } from './destinations'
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

export function renderRegistryManifest(entry: RegistryEntry, config: FictcnConfig, destinations?: RegistryDestinations) {
  const files = renderRegistryEntryFiles(entry, config, destinations).map((file, index) => {
    const template = entry.files[index]
    const type = template.registryType ?? fileType((file.originalPath ?? file.relativePath).replaceAll('\\', '/'), config)
    return {
      path: file.relativePath,
      content: file.content,
      type,
      ...(type === 'registry:page' || type === 'registry:file' || template.explicitTarget ? { target: file.relativePath } : {}),
    }
  })
  if (!files.length && !entry.bundle) throw new Error(`No files for ${entry.name}`)
  return {
    $schema: registryItemSchemaUrl,
    name: entry.name,
    type: entry.registryType ?? (entry.bundle ? 'registry:item' : entry.example ? 'registry:example'
      : entry.type === 'block' ? 'registry:block'
        : entry.type === 'theme' ? 'registry:style' : files[0].type),
    ...entry.metadata,
    ...(entry.baseConfig && { config: entry.baseConfig }),
    ...(entry.font && { font: entry.font }),
    ...(entry.title && { title: entry.title }),
    description: entry.description,
    dependencies: getInstallDependencies(entry, config),
    ...(entry.devDependencies?.length && { devDependencies: entry.devDependencies }),
    registryDependencies: entry.registryDependencies,
    files,
  }
}
