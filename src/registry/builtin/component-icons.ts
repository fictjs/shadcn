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
        glyph.trim().replace('export function createGlyph(', 'function createGlyph('))
    },
  }],
}
