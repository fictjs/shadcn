import { renderRegistryFont } from '../../../packages/registry/src/font'
import { fonts } from '../../../packages/styles/src/preset'
import type { RegistryEntry } from '../types'

export const builtinFonts: RegistryEntry[] = [false, true].flatMap(heading => fonts.map(definition => {
  const name = (heading ? 'font-heading-' : 'font-') + definition.name
  const { dependency, css, font } = renderRegistryFont(name, {
    family: definition.family,
    provider: definition.provider,
    variable: heading ? '--font-heading' : definition.registryVariable,
    ...('weight' in definition && { weight: definition.weight }),
    subsets: definition.subsets,
    import: definition.import,
    dependency: definition.dependency,
  })
  return {
    name, font,
    title: definition.title + (heading ? ' (Heading)' : ''),
    version: '0.7.0',
    type: 'theme' as const,
    registryType: 'registry:font' as const,
    description: definition.title + (heading ? ' heading font' : ' body font') + ' for Fict',
    dependencies: [dependency],
    registryDependencies: [],
    files: [{ path: `{{themesDir}}/registry/${name}.css`, content: () => css }],
  }
}))
