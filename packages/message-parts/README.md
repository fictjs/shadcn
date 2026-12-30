# @fictjs/shadcn-message-parts

Index a message's parts and render them in Fict without importing an AI client.
The same modules are available from `fictcn add message-parts`.

```tsx
import { createMessageParts, MessageParts } from '@fictjs/shadcn-message-parts'

export function Reply() {
  const message = { role: 'assistant', parts: [{ type: 'text', text: 'Ready' }] }
  const parts = createMessageParts(message)
  return <MessageParts parts={parts} components={{ text: ({ part }) => part.text }} />
}
```

- `protocol` preserves source order. `all` defaults to role-specific display order.
  Supply `order: 'protocol'`, a list of kinds, or a sorting function to customize it.
- `tools` groups call and result records by tool call ID. `toolParts` contains individual records.
- `adapter`, `getKey`, and `classifyPart` support other message schemas.
- Renderers are chosen by exact protocol type, tool or data name, kind, then fallback.
  Unhandled parts are omitted. Choose which information to show by providing renderers.
- For a live stream, derive parts from the current message as it changes. Pass a stable
  identifier in `getKey` for parts that move or are inserted before existing content.
