import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, getMessageText, type ChatTransport, type UIMessage } from '@/lib/hooks/use-chat'
import { $state } from 'fict'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { CodeBlock, CodeBlockContent } from '@/components/ui/code-block'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'
import { Markdown } from '@/components/ui/markdown'
import { Message, MessageContent } from '@/components/ui/message'
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from '@/components/ui/message-scroller'
import { Spinner } from '@/components/ui/spinner'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

const script = createChat()
  .user('What changed in the toolbar?')
  .assistant(({ writer }) => {
    writer.reasoning('Compared two toolbar snapshots.', { delayMs: 24 })
    writer.tool('Inspect toolbar', { dynamic: true, input: { file: 'toolbar.tsx' } })
      .sleep(320).output('2 labels changed · 1 icon added')
    writer.text('The **Save** button now has an icon and the labels are shorter.')
  })
  .user('How do I verify the changes?')
  .assistant('Run `pnpm test` and check both keyboard and pointer navigation.')

const questions = script.get().filter(message => message.role === 'user').map(getMessageText)
function matchesScript(history: UIMessage[]) {
  return history.filter(message => message.role === 'user').every((message, index) => getMessageText(message) === questions[index])
}

function Part(props: { part: UIMessage['parts'][number] }) {
  const { part } = props
  if (part.type === 'text') return <Markdown mode="streaming" value={part.text} />
  if (part.type === 'reasoning') {
    return (
      <Trace>
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine><TraceIcon>◇</TraceIcon><TraceTitle>Activity summary</TraceTitle></TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>{part.text}</TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
    )
  }
  if (part.type === 'dynamic-tool') {
    return (
      <Trace>
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceIcon>{part.state === 'output-available' ? '✓' : <Spinner />}</TraceIcon>
              <TraceTitle>{part.toolName}</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <CodeBlock size="sm">
              <CodeBlockContent wrap>{String(part.output ?? 'Checking…')}</CodeBlockContent>
            </CodeBlock>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
    )
  }
  return null
}

function Turn(props: { message: UIMessage }) {
  const { message } = props
  return message.role === 'user' ? (
    <Message align="end">
      <MessageContent>
        <Bubble align="end" variant="muted"><BubbleContent>{getMessageText(message)}</BubbleContent></Bubble>
      </MessageContent>
    </Message>
  ) : (
    <Message>
      <MessageContent class="gap-3">
        {message.parts.map((part, index) => <Part key={index} part={part} />)}
      </MessageContent>
    </Message>
  )
}

export default function ChatDemoExample() {
  const demo = script.transport({ delayMs: 24 })
  const other = createChat().transport({
    delayMs: 16,
    fallback: 'This local thread supports the suggested questions. Reset to replay.',
  })
  const transport: ChatTransport<UIMessage> = {
    sendMessages(request) {
      const selected = matchesScript(request.messages) ? demo : other
      return selected.sendMessages(request)
    },
    reconnectToStream: async () => null,
  }
  const chat = useChat({ transport })
  let draft = $state<string | null>(null)
  const busy = () => chat.status() === 'streaming' || chat.status() === 'submitted'
  function text() {
    const next = matchesScript(chat.messages()) ? script.next(chat.messages()) : null
    return draft ?? (next ? getMessageText(next) : '')
  }
  function suggest() { draft = null }
  function clear() { draft = '' }
  function edit(event: Event) { draft = (event.currentTarget as HTMLTextAreaElement).value }
  function keyDown(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
    event.preventDefault()
    const field = event.currentTarget as HTMLTextAreaElement
    field.form?.requestSubmit()
  }
  function send(event: SubmitEvent) {
    event.preventDefault()
    const prompt = text().trim()
    if (busy() || !prompt) return
    draft = null
    void chat.sendMessage({ text: prompt })
  }
  function reset() {
    chat.clearError()
    chat.setMessages([])
    draft = null
  }
  return (
    <MessageScrollerProvider autoScroll>
      <div class="mx-auto grid w-full max-w-xl gap-4 p-3">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h3 class="font-medium">Project assistant</h3>
            <p class="text-sm text-muted-foreground">A local conversation about your UI.</p>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Reset conversation" disabled={busy()} onClick={reset}>↻</Button>
              </TooltipTrigger>
              <TooltipContent>Reset</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <MessageScroller class="h-80">
          <MessageScrollerViewport>
            <MessageScrollerContent class="gap-5 px-2 py-3">
              {chat.messages().length === 0 && (
                <Empty class="min-h-56">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">✦</EmptyMedia>
                    <EmptyTitle>Start a thread</EmptyTitle>
                    <EmptyDescription>Try the suggested prompt or write your own.</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
              {chat.messages().map(message => (
                <MessageScrollerItem key={message.id} messageId={message.id} scrollAnchor={message.role === 'user'}>
                  <Turn message={message} />
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
        {chat.error() && <p role="alert">{chat.error()?.message}</p>}
        <form onSubmit={send}>
          <InputGroup>
            <InputGroupTextarea
              aria-label="Message"
              placeholder="Ask about the project…"
              value={text()}
              onInput={edit}
              onKeyDown={keyDown}
            />
            <InputGroupAddon align="block-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <InputGroupButton size="icon-sm" variant="outline" aria-label="Prompt ideas">+</InputGroupButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" side="top">
                  <DropdownMenuItem onSelect={suggest}>Suggested question</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={clear}>Clear draft</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <span class="text-xs" role="status">{chat.status()}</span>
              {busy() ? (
                <InputGroupButton class="ms-auto" onClick={() => { void chat.stop() }}>Stop</InputGroupButton>
              ) : (
                <InputGroupButton type="submit" variant="default" class="ms-auto" disabled={!text().trim()}>Send</InputGroupButton>
              )}
            </InputGroupAddon>
          </InputGroup>
        </form>
      </div>
    </MessageScrollerProvider>
  )
}
