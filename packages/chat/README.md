# @fictjs/shadcn-chat

Use the AI SDK in Fict 0.40 components. To own the binding in your application, run
`fictcn add use-chat` and import it from `@/lib/hooks/use-chat`.

This example uses the optional `@shadcn/helpers@0.3.0` package to replay a conversation
locally. Replace the scripted transport with your AI SDK `ChatTransport` for a live backend.

```tsx
import { createChat } from '@shadcn/helpers/ai-sdk'
import { getMessageText, useChat } from '@fictjs/shadcn-chat'

export function ReleaseNotes() {
  const text = 'What changed?'
  const script = createChat().user(text).assistant('You can now move tasks with the keyboard.')
  const chat = useChat({ transport: script.transport({ delayMs: 12 }) })
  return (
    <section>
      <button type="button" disabled={chat.status() !== 'ready' || chat.messages().length > 0}
        onClick={() => { void chat.sendMessage({ text }) }}>Show changes</button>
      <div role="log" aria-label="Release notes">
        {chat.messages().map(message => <p key={message.id}>{getMessageText(message)}</p>)}
      </div>
      {chat.error() && <p role="alert">{chat.error()?.message}</p>}
    </section>
  )
}
```

- Call `useChat` once inside the component. Read `status()`, `messages()`,
  `lastMessage()` and `error()` in JSX. `getMessageText` joins the text parts.
  Use `message.parts` to render tools, files and other data.
- Use `setMessages(next)` or `setMessages(previous => previous.slice(0, -1))`
  to edit local history. `stop()` interrupts a response. For a transport that
  supports resuming, `resume: true` requests a stream on mount.
- The hook disposes a chat it creates. To keep a stream active when a view
  unmounts, pass `useChat({ chat })` a shared `new Chat({ transport })`.
  The owner of that instance should call `await chat.dispose()` when finished.
