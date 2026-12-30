# @fictjs/shadcn-markdown

Render CommonMark and GFM as Fict nodes in the browser or during server rendering. Use the primitive directly for a custom renderer or install `fictcn add markdown` to get the styled wrapper with syntax highlighting and copy controls.

```tsx
import { Markdown } from '@fictjs/shadcn-markdown'

export function Notes(props: { content: () => string; pending: boolean }) {
  return <Markdown value={props.content} isAnimating={props.pending} />
}
```

The input can be a string or an accessor. `isAnimating` sets `aria-busy` and selects streaming mode by default. Choose `mode="static"` or `mode="streaming"` explicitly to control incomplete Markdown. The renderer treats HTML as text. Images load by default. Set `allowImages={false}` to show their alt text instead.

## Typography and code

Import `@fictjs/shadcn-typeset/typeset.css` after your reset or Tailwind import and pass `typeset` to enable scoped typography and scrollable tables. Supply a preset class through `class`. The extra stylesheet is optional.

```tsx
import { Markdown } from '@fictjs/shadcn-markdown'

export function Article(props: { source: string }) {
  return <Markdown typeset class="typeset-docs" value={props.source} />
}
```

Pass `components={{ code: renderCode }}` to render a fenced block. The renderer receives `code`, `language`, `meta` and `incomplete`. Treat this data as untrusted text.

`renderMarkdown(value, options)` returns a fragment for an existing wrapper. Supply a unique `identifierPrefix` when rendering multiple fragments with footnotes. The `Markdown` component allocates its own prefix automatically.
