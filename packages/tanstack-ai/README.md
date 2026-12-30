# @fictjs/shadcn-tanstack-ai

Use a TanStack AI client in a Fict 0.40 component. Run `fictcn add use-tanstack-chat`
to copy the binding and its client declarations into your project.

Supply a TanStack AI connection through the client options. For an offline
demo, `fictcn add create-tanstack-chat` installs the matching scripted transport
and the declarations for its client API.

```tsx
import { getMessageText, useTanStackChat, type ChatClientOptions } from '@fictjs/shadcn-tanstack-ai'

export function BuildStatus(options: ChatClientOptions) {
  const chat = useTanStackChat(options)
  const question = 'Did the build finish?'
  return (
    <section>
      <button type="button" disabled={chat.isLoading() || chat.messages().length > 0}
        onClick={() => { void chat.sendMessage(question) }}>Check build</button>
      <div role="log" aria-label="Build status">
        {chat.messages().map(message => <p key={message.id}>{getMessageText(message)}</p>)}
      </div>
      {chat.error() && <p role="alert">{chat.error()?.message}</p>}
    </section>
  )
}
```

- `useTanStackChat` owns the client. It stops and disposes the client when the
  component unmounts. Set `live: true` for a live connection after browser mount.
  Read `connectionStatus()`, `isSubscribed()` and `sessionGenerating()` independently.
- `messages()` contains the full history. `getMessageText` joins text content.
  Use `addToolResult` and `addToolApprovalResponse` for tool interactions.
- With `outputSchema`, `partial()` exposes progress for the current user turn.
  `final()` returns `null` until that turn has a complete structured result.
  The schema describes the expected payload. Validate data on the server as well.
