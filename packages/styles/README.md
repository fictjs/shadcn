# @fictjs/shadcn-styles

Build-time component style maps for Tailwind CSS 4. Eight Fict shadcn presets
share the same class markers. Color palettes are selected separately.

```ts
import { getStyleMap, resolveStyleClasses, styles } from '@fictjs/shadcn-styles'

const compact = getStyleMap('mira')
const button = resolveStyleClasses('inline-flex cn-button cn-button-size-sm', compact)
```

Use the returned utility strings in generated source scanned by Tailwind.
Unknown class names are preserved. The package does not require a DOM or UI
framework. See `LICENSE.shadcn` for the original shadcn/ui styles and
`scripts/snapshot-react-styles.mjs` in the repository for the importer.

## Presets and CSS

The `/preset` entry handles named presets, v1/v2 share codes and Create URLs.
The `/design` entry merges an optional preset with explicit overrides. Pass
the registry palettes to `designCss` to get light and dark variables for both
HSL channels and full-color utilities. Load the font dependencies returned
by `designFonts` in your stylesheet first.

```ts
import { configureDesign, designCss, designFonts } from '@fictjs/shadcn-styles/design'
import { encodePreset, resolvePreset } from '@fictjs/shadcn-styles/preset'

export function buildTheme(palettes: Parameters<typeof designCss>[1]) {
  const code = encodePreset(resolvePreset('mira'))
  const { design } = configureDesign({ style: 'mira' }, { preset: code, chartColor: 'sky' })
  if (!design) return
  const imports = designFonts(design).map(font => font.dependency)
  return { imports, css: designCss(design, palettes) }
}
```
