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
