import { $state, onDestroy } from 'fict'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'
import {
  animateMessage,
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

const transcript = [
  'How should I check the release?',
  'Open the preview in a new tab. Test the menu using both pointer and keyboard. Verify the tablet layout before sharing the link.',
  'Is the conversation accessible?',
  'Try navigating the history with the arrow keys. Check that keyboard focus stays visible and that new replies do not take focus away from the input.',
  'What should I do if the reply grows while I read?',
  'Scroll back to a previous answer. You should be able to stay there while the new text arrives. Jump to the end to follow the stream again.',
]

export default function MessageScrollerStreamingExample() {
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

  let messages = $state<string[]>([])
  let annotations = $state<Record<number, string>>({})

  let streaming = $state(false)
  let timer: ReturnType<typeof setInterval> | undefined
  onDestroy(() => clearInterval(timer))

  function reset() {
    messages = []
    annotations = {}
    clearContext()
    clearInterval(timer)
    streaming = false
  }
  function send(event: SubmitEvent) {
    event.preventDefault()
    if (streaming || messages.length >= transcript.length) return
    const first = messages.length
    if (details()) annotations = { ...annotations, [first]: details() }
    clearContext()
    const reply = transcript[first + 1] ?? ''
    const prefix = transcript.slice(0, first + 1)
    messages = [...prefix, '']
    streaming = true
    let length = 0
    timer = setInterval(() => {
      length += 5
      messages = [...prefix, reply.slice(0, length)]
      if (length >= reply.length) {
        clearInterval(timer)
        streaming = false
      }
    }, 30)
  }
  function enter(node: HTMLDivElement | null) {
    animateMessage(node)
  }
  return (
    <MessageScrollerProvider autoScroll>
      <Card class="w-full max-w-md">
        <CardHeader>
          <CardTitle>Streaming messages</CardTitle>
          <CardDescription>Auto-scroll follows the latest reply as it streams.</CardDescription>
          <CardAction>
            <Button
              size="icon-sm"
              variant="outline"
              aria-label="Reset stream"
              onClick={reset}
              disabled={streaming || (messages.length === 0 && !details())}
            >
              <RotateCwIcon />
            </Button>
          </CardAction>
        </CardHeader>
        <MessageScroller class="h-60 border-y">
          <MessageScrollerViewport style={{ height: '240px', overflowY: 'auto' }}>
            <MessageScrollerContent class="gap-2 p-3">
              {messages.length === 0 && (
                <Empty class="min-h-48">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <MessageCircleDashedIcon />
                    </EmptyMedia>
                    <EmptyTitle>Ready to stream</EmptyTitle>
                    <EmptyDescription>Send the first message to start.</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
              {messages.map((text, i) => (
                <MessageScrollerItem key={i} messageId={'line-' + i} style={{ minHeight: '48px' }}>
                  <div ref={i % 2 === 0 ? enter : undefined}>
                    {annotations[i] && (
                      <p class="mb-1 text-end text-xs break-all text-muted-foreground">{annotations[i]}</p>
                    )}
                    <Bubble
                      variant={i % 2 ? 'muted' : 'default'}
                      align={i % 2 ? 'start' : 'end'}
                      class={i % 2 ? '' : 'ms-auto'}
                    >
                      <BubbleContent>{text}</BubbleContent>
                    </Bubble>
                  </div>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton direction="start" />
          <MessageScrollerButton />
        </MessageScroller>
        <form class="grid min-w-0 gap-2 px-4" onSubmit={send}>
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
              aria-label="Queued question"
              readOnly
              rows={2}
              value={transcript[messages.length] ?? 'No messages queued. Reset to replay.'}
            />
            <InputGroupAddon align="block-end" class="flex-wrap">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <InputGroupButton
                    aria-label="Add files"
                    size="icon-sm"
                    variant="outline"
                    disabled={streaming || messages.length >= transcript.length}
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

              <InputGroupButton
                class="ms-auto"
                size="icon-sm"
                type="submit"
                variant="default"
                aria-label={streaming ? 'Receiving reply' : 'Stream next reply'}
                disabled={streaming || messages.length >= transcript.length}
              >
                <ArrowUpIcon />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <p class="text-center text-xs text-muted-foreground">Scripted demo. Files and tools are local labels only.</p>
        </form>
      </Card>
    </MessageScrollerProvider>
  )
}
