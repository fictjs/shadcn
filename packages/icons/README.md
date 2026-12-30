# @fictjs/shadcn-icons

Render Lucide's named SVG imports with Fict, including on the server. Install
`lucide@0.474.0` in the consuming application to use the same icon node format.

```tsx
import { ArrowLeft, Camera } from 'lucide'
import { Icon, createIcon } from '@fictjs/shadcn-icons'

const BackIcon = createIcon(ArrowLeft)

export function Toolbar() {
  return (
    <div>
      <button><BackIcon size={16} />Back</button>
      <Icon icon={Camera} title="Photo" size={32} absoluteStrokeWidth />
    </div>
  )
}
```

Icons are decorative by default. Provide `title`, `aria-label` or
`aria-labelledby` for a meaningful standalone icon. Label an icon-only
button on the button itself. Only pass trusted icon imports to the renderer.
Importing the full `icons` object prevents unused icons from being removed.

## Component glyphs

The `/lucide`, `/tabler`, `/phosphor`, `/remixicon` and `/hugeicons` exports
share 357 names. The 192 public registry entries include five legacy names
with provider equivalents for ArrowUpDown, BellRing, Circle, MailOpen and
Slash. The compact module includes the 21 names used by 49 icon placements
in the reference components, plus the date input calendar and the submit
arrow in the default button demo. The CLI copies only this subset for standard components.

Use `RegistryArrowDownIcon`, `RegistryCircleCheckIcon` or `RegistryInfoIcon`
to select the public catalog mapping when it differs from a component's
mapping. See `/r/icons/index.json` for all names and their provider symbols.
The gallery sources use 86 additional combinations of these providers.
For instance, a button and a menu can share a Lucide glyph and pick
different Tabler or Hugeicons glyphs. Another 60 names cover direct
Lucide and Tabler imports from the documentation, charts, examples and legacy registry.
For those imports, Fict pairs the original outline with alternatives
in `scripts/lib/docs-icon-equivalents.mjs`. The snapshot script verifies each
export in all five libraries. Install `example-icons` to import
these combinations from `@/lib/example-icons`. The CLI copies only the
selected library. Named imports keep other glyphs out of the client bundle.

```tsx
import { CheckIcon, SelectorIcon } from '@fictjs/shadcn-icons/tabler'

export function Saved() {
  return <button><CheckIcon class="size-4" />Saved<SelectorIcon /></button>
}
```

Install `@hugeicons/core-free-icons@1.2.1` when using `/hugeicons`. Both its import
and require conditions load the synchronous ESM entry on Node 22.13 or later.
The other four sets include SVG geometry from the listed projects under their
original terms in `LICENSES`. The snapshot importer needs an installed local
checkout of the reference UI. Applications using these glyphs only need Fict.
