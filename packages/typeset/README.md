# @fictjs/shadcn-typeset

Scoped typography for documents, Markdown, and streaming messages. The stylesheet
uses native CSS layers and nesting. Import it after Tailwind or your CSS reset.

```css
@import "@fictjs/shadcn-typeset/typeset.css";
```

Wrap the output of your Fict renderer in `<article class="typeset">`. To keep
a widget's own spacing and typography, put `data-not-typeset` or the
`not-typeset` class on that widget. Use `.typeset-scroll` around wide tables.

## Generate a preset

```ts
import { createTypeset, parseTypeset } from '@fictjs/shadcn-typeset'

const settings = parseTypeset('?item=article&body=inter&leading=1.9')
const { css, className, dependencies } = createTypeset(settings)
```

Install and import the Fontsource packages listed in `dependencies`. Append
`css` after the base stylesheet and use `className` on the wrapper. The helper
deduplicates shared body, heading and code fonts. Fonts are optional when
using the base stylesheet alone.

`typesetQuery` serializes the settings for sharing. `shuffleTypeset` accepts a
set of locked keys and preserves the selected content. `parseTypeset` ignores
unknown choices. `createTypeset` rejects unsupported input before producing CSS.

The stylesheet and font catalog follow the MIT-licensed shadcn/ui Typeset
reference. Run `node scripts/snapshot-react-typeset.mjs /path/to/ui` from the
workspace root to refresh the snapshot. Tests enforce forward spacing and
exclude selectors that would restyle existing blocks when a sibling is appended.
