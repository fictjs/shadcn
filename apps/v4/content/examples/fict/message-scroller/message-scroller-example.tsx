import { ArrowUp as ArrowUpIcon, StopCircle as StopCircleIcon } from 'lucide'
import { Icon } from '@/components/ui/icon'
import { useChat, getMessageText } from '@/lib/hooks/use-chat'

import { createChat } from '@shadcn/helpers/ai-sdk'
import { Example, ExampleWrapper } from '@/components/ui/example'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from '@/components/ui/input-group'
import { Marker, MarkerContent, MarkerIcon } from '@/components/ui/marker'
import { Message, MessageContent } from '@/components/ui/message'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller'
import { Spinner } from '@/components/ui/spinner'

export default function MessageScrollerExample() {
  return (
    <ExampleWrapper>
      <MessageScrollerDemo />
    </ExampleWrapper>
  )
}

const chat = createChat()
  .user('Hello there!')
  .sleep(2000)
  .assistant("Hey, how's it going?")
  .user(
    `I'm prototyping an AI chat surface for our product docs.

Can you sketch a sensible component breakdown and call out anything I'd regret baking into v1?`,
  )
  .sleep(2000)
  .assistant(
    `## Recommended layout

Treat the chat as three layers so scrolling and the composer never fight each other:

| Layer | Responsibility |
| --- | --- |
| **Shell** | Card or page frame, title, status indicator |
| **Transcript** | \`overflow-y-auto\` message list |
| **Composer** | Input group, send, stop |

### Message rendering

- **User messages**: right-aligned, muted background, \`max-w-[80%]\`.
- **Assistant messages**: full width within the column; use \`whitespace-pre-wrap\` for text.

### Suggested component split

\`\`\`tsx
<ChatCard>
  <ChatHeader status={status} />
  <ChatTranscript messages={messages} />
  <ChatComposer onSubmit={sendMessage} onStop={stop} />
</ChatCard>
\`\`\`

### v1 pitfalls to avoid

1. **Inlining transport logic in the UI** — keep scripted/demo transport beside your example, not inside shared components.
2. **Fixed transcript height without \`overflow-hidden\`** — parent must clip, child must scroll, or the composer jumps.
3. **Not giving the scroller a ref or auto-scroll flag** — long replies should stay pinned to the bottom unless the user scrolls up.

### Practical next step

Start with plain \`whitespace-pre-wrap\` text to validate spacing and scroll behavior. Once the transcript feels right, you can swap assistant text rendering to a richer renderer if you need it.

Want me to walk through auto-scroll vs. manual scroll-to-bottom next?`,
  )
  .user('What about message spacing when one reply is short and the next is really long?')
  .sleep(2000)
  .assistant(
    `Good question. The scroll container should own vertical rhythm, not individual bubbles.

Use a consistent \`gap\` on the message list (something like \`gap-4\` or \`gap-6\`) so short and long messages sit on the same grid. For assistant replies that span many paragraphs, keep everything in one bubble rather than splitting on every line break — otherwise the transcript feels choppy when you're skimming.

When a long reply streams in, pin the viewport to the bottom with \`MessageScroller autoScroll\` until the user scrolls up. If they've scrolled away, show a scroll-to-bottom affordance instead of yanking them back mid-read.

That's usually enough for v1. Fancy diff animations or per-paragraph fade-ins can wait until you've validated that the base scroll + composer layout holds up on real devices.`,
  )
  .user('Thanks, that helps.')
  .sleep(1000)
  .assistant("Happy to help — send another message when you're ready to keep stepping through the demo.")

function MessageScrollerDemo() {
  const conversation = useChat({ messages: chat.get(0), transport: chat.transport({ delayMs: 10 }) })
  const busy = () => conversation.status() === 'submitted' || conversation.status() === 'streaming'
  const next = () => busy() ? null : chat.next(conversation.messages())
  const draft = () => {
    const message = next()
    return message ? getMessageText(message) : ''
  }

  function handleFormSubmit(event: SubmitEvent) {
    event.preventDefault()
    const message = next()
    if (message) void conversation.sendMessage(message)
  }

  return (
    <Example title="Chat" containerClassName="self-start">
      <Card class="h-140">
        <CardHeader>
          <CardTitle>How can I help you today?</CardTitle>
          <CardDescription>Status: {conversation.status()}</CardDescription>
        </CardHeader>
        <CardContent class="min-h-0 flex-1 overflow-hidden p-0">
          <MessageScrollerProvider>
            <MessageScroller>
              <MessageScrollerViewport>
                <MessageScrollerContent class="p-(--card-spacing)">
                  {conversation.messages().map((message) => (
                    <MessageScrollerItem
                      key={message.id}
                      messageId={message.id}
                      scrollAnchor={message.role === 'user'}
                    >
                      <Message align={message.role === 'user' ? 'end' : 'start'}>
                        <MessageContent>
                          {message.parts.map((part, index) => {
                            if (part.type !== 'text') {
                              return null
                            }

                            return (
                              <Bubble
                                key={`${message.id}-${index}`}
                                variant={message.role === 'user' ? 'default' : 'muted'}
                              >
                                <BubbleContent class="whitespace-pre-wrap">{part.text}</BubbleContent>
                              </Bubble>
                            )
                          })}
                        </MessageContent>
                      </Message>
                    </MessageScrollerItem>
                  ))}
                  {conversation.status() === 'submitted' ? (
                    <MessageScrollerItem scrollAnchor={false}>
                      <Marker role="status">
                        <MarkerIcon>
                          <Spinner />
                        </MarkerIcon>
                        <MarkerContent>Thinking...</MarkerContent>
                      </Marker>
                    </MessageScrollerItem>
                  ) : null}
                </MessageScrollerContent>
              </MessageScrollerViewport>
              <MessageScrollerButton />
            </MessageScroller>
          </MessageScrollerProvider>
        </CardContent>
        <CardFooter>
          {conversation.error() && <p role="alert">{conversation.error()?.message}</p>}
          <form onSubmit={handleFormSubmit} class="w-full" id="chat-form">
            <InputGroup>
              <InputGroupTextarea
                placeholder="Ask me anything..."
                class="h-10 min-h-10 overflow-y-auto"
                value={draft()}
                aria-label="Next message"
                readOnly
              />
              <InputGroupAddon align="block-end" class="p-2">
                <InputGroupButton
                  variant="default"
                  size="icon-sm"
                  type="submit"
                  disabled={!next()}
                  class="ml-auto data-[hidden=true]:hidden"
                  hidden={busy()} data-hidden={busy()}
                >
                  <Icon icon={ArrowUpIcon} />
                  <span class="sr-only">Send</span>
                </InputGroupButton>
                <InputGroupButton
                  size="icon-sm"
                  type="button"
                  hidden={!busy()} data-hidden={!busy()}
                  class="ml-auto data-[hidden=true]:hidden"
                  onClick={() => { void conversation.stop() }}
                >
                  <Icon icon={StopCircleIcon} />
                  <span class="sr-only">Stop</span>
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </form>
        </CardFooter>
      </Card>
    </Example>
  )
}

/*
Adapted from shadcn/ui, https://github.com/shadcn-ui/ui
MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
