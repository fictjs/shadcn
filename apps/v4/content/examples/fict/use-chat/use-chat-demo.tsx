import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, getMessageText } from '@/lib/hooks/use-chat'
import { Button } from '@/components/ui/button'

export default function UseChatDemoExample() {
  const text = 'What changed this week?'
  const script = createChat().user(text).assistant('We added keyboard shortcuts and improved contrast.')
  const chat = useChat({ transport: script.transport({ delayMs: 8 }) })
  const busy = () => chat.status() === 'submitted' || chat.status() === 'streaming'
  function sendOrReset() {
    if (chat.messages().length) {
      chat.clearError()
      chat.setMessages([])
    } else {
      void chat.sendMessage({ text })
    }
  }
  return (
    <div class="grid w-full max-w-sm gap-4">
      <div role="log" class="grid gap-2 text-sm" aria-label="Chat history">
        {chat.messages().map(message => (
          <p key={message.id} class="rounded-lg bg-muted p-3">{getMessageText(message)}</p>
        ))}
      </div>
      <Button disabled={busy()} onClick={sendOrReset}>{chat.messages().length ? 'Clear chat' : 'Ask for a summary'}</Button>
      <output class="text-sm text-muted-foreground">{chat.status()}</output>
    </div>
  )
}
