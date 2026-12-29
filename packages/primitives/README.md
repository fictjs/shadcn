# @fictjs/shadcn-primitives

Unstyled Fict components. Build both ESM and CommonJS entry points with
`pnpm build:primitives` from the repository root. The CLI embeds these same
sources in the owning registry entry, so an offline install does not require
a separate package download.

## Message scroller

Import `MessageScroller` from `@fictjs/shadcn-primitives/message-scroller`.
Place a `Root`, `Viewport`, `Content` and vertically ordered `Item` elements
inside `Provider`. Give the viewport a bounded height and vertical overflow.
Use stable, unique `messageId` values for visibility, jumps and prepend
preservation. Mark the first message in each turn with `scrollAnchor`.

`defaultScrollPosition` defaults to `end`. Set it to `start` or `last-anchor`
to restore a different initial view. With `autoScroll` enabled, the viewport
follows replies until the reader leaves the end. `scrollEdgeThreshold`,
`scrollPreviousItemPeek` and `scrollMargin` are in CSS pixels.

Inside the provider, `useMessageScroller()` exposes `scrollToMessage(id, options)`,
`scrollToStart(options)` and `scrollToEnd(options)`. Missing message targets are
queued and return false. Read the properties of `useMessageScrollerScrollable()`
and `useMessageScrollerVisibility()` inside bindings to subscribe to edge and
visibility changes. Each provider owns its listeners and observers.
