import { createChat } from '@/lib/hooks/create-tanstack-chat'
import { useTanStackChat, getMessageText } from '@/lib/hooks/use-tanstack-chat'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'
import { Message, MessageContent, MessageHeader } from '@/components/ui/message'
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from '@/components/ui/message-scroller'

export default function TanstackAiHelperDemoExample() {
  const script = createChat()
    .user('When does a thread follow new messages?')
    .assistant('Enable autoScroll on MessageScrollerProvider. Following pauses when the reader scrolls back through history.')
    .user('How can I return to the latest reply?')
    .assistant('Use MessageScrollerButton. It becomes available when new messages are below the viewport.')
  const chat = useTanStackChat({ connection: script.transport({ delayMs: 25 }) })
  const busy = () => chat.status() === 'streaming' || chat.status() === 'submitted'
  function question() {
    const next = script.next(chat.messages())
    return next ? getMessageText(next) : ''
  }
  function send(event: SubmitEvent) {
    event.preventDefault()
    const text = question()
    if (text && !busy()) void chat.sendMessage(text)
  }
  function reset() {
    chat.clear()
  }
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>TanStack AI chat</CardTitle>
        <CardDescription>A two-turn conversation using a local transport.</CardDescription>
        <CardAction>
          <Button size="sm" variant="outline" onClick={reset} disabled={busy()}>Reset</Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <MessageScrollerProvider autoScroll>
          <MessageScroller class="h-60">
            <MessageScrollerViewport>
              <MessageScrollerContent class="gap-3 px-1">
                {chat.messages().length === 0 ? (
                  <Empty>
                    <EmptyHeader>
                      <EmptyTitle>Start a conversation</EmptyTitle>
                      <EmptyDescription>Send the suggested question below.</EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : null}
                {chat.messages().map(message => (
                  <MessageScrollerItem key={message.id} messageId={message.id} scrollAnchor={message.role === 'user'}>
                    <Message align={message.role === 'user' ? 'end' : 'start'}>
                      <MessageContent>
                        <MessageHeader>{message.role === 'user' ? 'You' : 'Assistant'}</MessageHeader>
                        <Bubble variant={message.role === 'user' ? 'default' : 'muted'} align={message.role === 'user' ? 'end' : 'start'}>
                          <BubbleContent>{getMessageText(message)}</BubbleContent>
                        </Bubble>
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>
        {chat.error() && <p role="alert">{chat.error()?.message}</p>}
      </CardContent>
      <CardFooter>
        <form class="w-full" onSubmit={send}>
          <InputGroup>
            <InputGroupTextarea
              aria-label="Suggested question"
              readOnly
              value={busy() ? 'Receiving a reply…' : question() || 'Conversation finished'}
            />
            <InputGroupAddon align="block-end" class="justify-between">
              <span role="status">{chat.status()}</span>
              {busy() ? (
                <InputGroupButton type="button" onClick={() => { void chat.stop() }}>Stop</InputGroupButton>
              ) : (
                <InputGroupButton variant="default" type="submit" disabled={!question()}>Send</InputGroupButton>
              )}
            </InputGroupAddon>
          </InputGroup>
        </form>
      </CardFooter>
    </Card>
  )
}
