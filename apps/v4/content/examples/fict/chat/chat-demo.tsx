import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, getMessageText, type ChatTransport, type UIMessage } from '@/lib/hooks/use-chat'
import { $state } from 'fict'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { CodeBlock, CodeBlockContent } from '@/components/ui/code-block'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'
import { Markdown } from '@/components/ui/markdown'
import { Message, MessageContent } from '@/components/ui/message'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace'
import {
  ArrowUpIcon,
  CircleCheckIcon,
  GlobeIcon,
  LoaderCircleIcon,
  MessageCircleDashedIcon,
  PaperclipIcon,
  PlusIcon,
  RotateCwIcon,
  TelescopeIcon,
  TerminalIcon,
} from '@/lib/example-icons'

const script = createChat()
  .user('What changed in the toolbar?')
  .assistant(({ writer }) => {
    writer.reasoning('Compared two toolbar snapshots.', { delayMs: 24 })
    writer
      .tool('Inspect toolbar', { dynamic: true, input: { file: 'toolbar.tsx' } })
      .sleep(320)
      .output('2 labels changed · 1 icon added')
    writer.text('The **Save** button now has an icon and the labels are shorter.')
  })
  .user('How do I verify the changes?')
  .assistant('Run `pnpm test` and check both keyboard and pointer navigation.')

const questions = script
  .get()
  .filter(message => message.role === 'user')
  .map(getMessageText)
function matchesScript(history: UIMessage[]) {
  return history
    .filter(message => message.role === 'user')
    .every((message, index) => getMessageText(message) === questions[index])
}

function Part(props: { part: UIMessage['parts'][number] }) {
  const { part } = props
  if (part.type === 'text') return <Markdown mode="streaming" value={part.text} />
  if (part.type === 'reasoning') {
    return (
      <Trace>
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine status={part.state === 'streaming' ? 'running' : undefined}>
              <TraceIcon>
                {part.state === 'streaming' ? (
                  <LoaderCircleIcon class="motion-safe:animate-spin" />
                ) : (
                  <CircleCheckIcon />
                )}
              </TraceIcon>
              <TraceTitle>Activity summary</TraceTitle>
            </TraceLine>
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
            <TraceLine
              status={
                part.state === 'output-error' ? 'error' : part.state === 'output-available' ? undefined : 'running'
              }
            >
              <TraceIcon>
                <TerminalIcon />
              </TraceIcon>
              <TraceTitle>{part.toolName}</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <CodeBlock size="sm">
              <CodeBlockContent wrap>
                {part.state === 'output-error' ? part.errorText : String(part.output ?? 'Checking…')}
              </CodeBlockContent>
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
        {typeof message.metadata === 'string' && message.metadata && (
          <p class="break-all text-xs text-muted-foreground">{message.metadata}</p>
        )}
        <Bubble align="end" variant="muted">
          <BubbleContent>{getMessageText(message)}</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  ) : (
    <Message>
      <MessageContent class="gap-3">
        {message.parts.map((part, index) => (
          <Part key={index} part={part} />
        ))}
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
  let draft = $state<string | null>(null)
  const busy = () => chat.status() === 'streaming' || chat.status() === 'submitted'
  function text() {
    const next = matchesScript(chat.messages()) ? script.next(chat.messages()) : null
    return draft ?? (next ? getMessageText(next) : '')
  }
  function suggest() {
    draft = null
  }
  function clear() {
    draft = ''
  }
  function edit(event: Event) {
    draft = (event.currentTarget as HTMLTextAreaElement).value
  }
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
    void chat.sendMessage({ text: prompt, metadata: details() })
    clearContext()
  }
  function reset() {
    clearContext()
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
            <p class="text-sm text-muted-foreground">Local demo. Tools are simulated and files stay on this device.</p>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Reset conversation" disabled={busy()} onClick={reset}>
                  <RotateCwIcon />
                </Button>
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
                    <EmptyMedia variant="icon">
                      <MessageCircleDashedIcon />
                    </EmptyMedia>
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
              aria-label="Message"
              placeholder="Ask about the project…"
              value={text()}
              onInput={edit}
              onKeyDown={keyDown}
            />
            <InputGroupAddon align="block-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <InputGroupButton size="icon-sm" variant="outline" aria-label="Prompt ideas">
                    <PlusIcon />
                  </InputGroupButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" side="top">
                  <DropdownMenuItem onSelect={browse}>
                    <PaperclipIcon />
                    Add Photos &amp; Files
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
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
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={suggest}>Suggested question</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={clear}>Clear draft</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <span class="text-xs" role="status">
                {chat.status()}
              </span>
              {busy() ? (
                <InputGroupButton
                  class="ms-auto"
                  onClick={() => {
                    void chat.stop()
                  }}
                >
                  Stop
                </InputGroupButton>
              ) : (
                <InputGroupButton
                  type="submit"
                  size="icon-sm"
                  aria-label="Send"
                  variant="default"
                  class="ms-auto"
                  disabled={!text().trim()}
                >
                  <ArrowUpIcon />
                </InputGroupButton>
              )}
            </InputGroupAddon>
          </InputGroup>
        </form>
      </div>
    </MessageScrollerProvider>
  )
}
