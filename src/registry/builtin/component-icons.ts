import componentNames from '../../../packages/icons/src/glyph-names.json'
import hugeiconsCatalog from '../../../packages/icons/src/catalog/hugeicons.ts?raw'
import lucideCatalog from '../../../packages/icons/src/catalog/lucide.ts?raw'
import phosphorCatalog from '../../../packages/icons/src/catalog/phosphor.ts?raw'
import remixiconCatalog from '../../../packages/icons/src/catalog/remixicon.ts?raw'
import tablerCatalog from '../../../packages/icons/src/catalog/tabler.ts?raw'
import glyph from '../../../packages/icons/src/glyph.ts?raw'
import hugeicons from '../../../packages/icons/src/glyphs/hugeicons.ts?raw'
import lucide from '../../../packages/icons/src/glyphs/lucide.ts?raw'
import phosphor from '../../../packages/icons/src/glyphs/phosphor.ts?raw'
import remixicon from '../../../packages/icons/src/glyphs/remixicon.ts?raw'
import tabler from '../../../packages/icons/src/glyphs/tabler.ts?raw'
import type { RegistryEntry } from '../types'

const libraries = { lucide, hugeicons, tabler, phosphor, remixicon }

export const componentIcons: RegistryEntry = {
  name: 'component-icons',
  version: '0.7.0',
  type: 'ui-component',
  subtype: 'lib',
  description: 'Named Fict SVG glyphs for the selected component icon library',
  dependencies: [],
  designDependencies: design => design.iconLibrary === 'hugeicons' ? ['@hugeicons/core-free-icons@1.2.1'] : [],
  registryDependencies: [],
  files: [{
    path: '{{libDir}}/component-icons.ts',
    content: ({ config }) => {
      const library = config.design?.iconLibrary ?? 'lucide'
      const source = libraries[library]
      if (typeof source !== 'string') throw new Error(`Unknown component icon library: ${library}`)
      return source.replace("import { createGlyph } from '../glyph'", () =>
        glyph.trim())
    },
  }],
}

// The extended catalog is installed only when requested by a demo or block.
// Keep the small component set and the SVG renderer shared between both files.
const catalogs = {
  lucide: lucideCatalog, tabler: tablerCatalog, hugeicons: hugeiconsCatalog,
  phosphor: phosphorCatalog, remixicon: remixiconCatalog,
}

export const exampleIcons: RegistryEntry = {
  ...componentIcons,
  name: 'example-icons',
  description: 'Design-aware icons for examples, applications and custom layouts',
  registryDependencies: ['component-icons'],
  files: [{
    path: '{{libDir}}/example-icons.ts',
    content: context => {
      const library = context.config.design?.iconLibrary ?? 'lucide'
      const source = catalogs[library]
      if (typeof source !== 'string') throw new Error(`Unknown example icon library ${library}`)
      const shared = JSON.stringify(context.aliasFor(context.config.libDir + '/component-icons'))
      return source
        .replace("import { createGlyph } from '../glyph'", () => 'import { createGlyph } from ' + shared)
        .replace(`export * from '../glyphs/${library}'`, () => `export { ${Object.keys(componentNames).join(', ')} } from ${shared}`)
    },
  }],
}
