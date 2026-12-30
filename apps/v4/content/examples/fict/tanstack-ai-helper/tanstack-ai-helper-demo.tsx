import { $state } from 'fict'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { createChat } from '@/lib/hooks/create-tanstack-chat'
import { useTanStackChat, getMessageText } from '@/lib/hooks/use-tanstack-chat'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'
import { Message, MessageContent, MessageHeader } from '@/components/ui/message'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller'
import {
  ArrowUpIcon,
  GlobeIcon,
  ImageIcon,
  MessageCircleDashedIcon,
  PaperclipIcon,
  PlusIcon,
  RotateCwIcon,
  TelescopeIcon,
} from '@/lib/example-icons'

export default function TanstackAiHelperDemoExample() {
  let picker: HTMLInputElement | null = null
  let files = $state<string[]>([])
  let mode = $state('')
  const details = () => [mode, ...files].filter(Boolean).join(' · ')
  function selectFiles(event: Event) {
    const input = event.currentTarget as HTMLInputElement
    files = [...files, ...Array.from(input.files ?? [], file => file.name)]
    input.value = ''
  }
  function browse() {
    picker?.click()
  }
  function clearContext() {
    mode = ''
    files = []
  }
  let annotations = $state<Record<number, string>>({})
  const script = createChat()
    .user('When does a thread follow new messages?')
    .assistant(
      'Enable autoScroll on MessageScrollerProvider. Following pauses when the reader scrolls back through history.',
    )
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
    if (!text || busy()) return
    if (details()) annotations = { ...annotations, [chat.messages().length]: details() }
    clearContext()
    void chat.sendMessage(text)
  }
  function reset() {
    annotations = {}
    clearContext()
    chat.clear()
  }
  return (
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>TanStack AI chat</CardTitle>
        <CardDescription>Two local turns. File names and tools are labels only.</CardDescription>
        <CardAction>
          <Button size="sm" variant="outline" onClick={reset} disabled={busy()}>
            <RotateCwIcon />
            Reset
          </Button>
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
                      <EmptyMedia variant="icon">
                        <MessageCircleDashedIcon />
                      </EmptyMedia>
                      <EmptyTitle>Start a conversation</EmptyTitle>
                      <EmptyDescription>Send the suggested question below.</EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : null}
                {chat.messages().map((message, index) => (
                  <MessageScrollerItem key={message.id} messageId={message.id} scrollAnchor={message.role === 'user'}>
                    <Message align={message.role === 'user' ? 'end' : 'start'}>
                      <MessageContent>
                        {annotations[index] && (
                          <p class="break-all text-xs text-muted-foreground">{annotations[index]}</p>
                        )}
                        <MessageHeader>{message.role === 'user' ? 'You' : 'Assistant'}</MessageHeader>
                        <Bubble
                          variant={message.role === 'user' ? 'default' : 'muted'}
                          align={message.role === 'user' ? 'end' : 'start'}
                        >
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
        <form class="w-full min-w-0" onSubmit={send}>
          <input
            hidden
            type="file"
            aria-label="Select local files"
            multiple
            ref={node => {
              picker = node
            }}
            onChange={selectFiles}
          />
          {details() && (
            <div class="mb-2 flex min-w-0 items-center gap-2 text-xs">
              <span class="break-all">{details()}</span>
              <Button variant="outline" size="xs" type="button" onClick={clearContext}>
                Clear context
              </Button>
            </div>
          )}
          <InputGroup>
            <InputGroupTextarea
              aria-label="Suggested question"
              readOnly
              value={busy() ? 'Receiving a reply…' : question() || 'Conversation finished'}
            />
            <InputGroupAddon align="block-end" class="justify-between">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <InputGroupButton
                    aria-label="Add files"
                    size="icon-sm"
                    variant="outline"
                    disabled={busy() || !question()}
                  >
                    <PlusIcon />
                  </InputGroupButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" align="start">
                  <DropdownMenuItem onSelect={browse}>
                    <PaperclipIcon />
                    Add Photos &amp; Files
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => {
                      mode = 'Create Image'
                    }}
                  >
                    <ImageIcon />
                    Create Image
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => {
                      mode = 'Deep Research'
                    }}
                  >
                    <TelescopeIcon />
                    Deep Research
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => {
                      mode = 'Web Search'
                    }}
                  >
                    <GlobeIcon />
                    Web Search
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <span role="status">{chat.status()}</span>
              {busy() ? (
                <InputGroupButton
                  type="button"
                  onClick={() => {
                    void chat.stop()
                  }}
                >
                  Stop
                </InputGroupButton>
              ) : (
                <InputGroupButton
                  variant="default"
                  type="submit"
                  size="icon-sm"
                  aria-label="Send"
                  disabled={!question()}
                >
                  <ArrowUpIcon />
                </InputGroupButton>
              )}
            </InputGroupAddon>
          </InputGroup>
        </form>
      </CardFooter>
    </Card>
  )
}
