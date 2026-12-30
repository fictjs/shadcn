import { $state } from 'fict'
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
  PaperclipIcon,
  PlusIcon,
  RotateCwIcon,
  TelescopeIcon,
} from '@/lib/example-icons'

const transcript = [
  'What is left for launch?',
  'The theme switcher and a keyboard review.',
  'Who can review the sidebar?',
  'Kai is available this morning.',
  'Can we keep the smaller icons?',
  'Yes. The hit targets are still large enough.',
  'How does the new form look?',
  'Labels and help text now fit on narrow screens.',
  'Did we fix the export?',
  'The CSV download has the right column names.',
  'Can I test the preview?',
  'Yes, the build is ready.',
]

export default function MessageScrollerPreviousContextExample() {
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

  let messages = $state<string[]>(transcript.slice(0, 2))
  let annotations = $state<Record<number, string>>({})
  let peek = $state(36)

  function reset() {
    messages = transcript.slice(0, 2)
    annotations = {}
    clearContext()
    peek = 36
  }
  function send(event: SubmitEvent) {
    event.preventDefault()
    if (messages.length >= transcript.length) return
    const first = messages.length
    if (details()) annotations = { ...annotations, [first]: details() }
    clearContext()
    messages = transcript.slice(0, first + 2)
  }
  function enter(node: HTMLDivElement | null) {
    animateMessage(node)
  }
  return (
    <MessageScrollerProvider scrollMargin={24} scrollPreviousItemPeek={peek}>
      <Card class="w-full max-w-md">
        <CardHeader>
          <CardTitle>Keeping context visible</CardTitle>
          <CardDescription>Leave part of the previous reply in view.</CardDescription>
          <CardAction>
            <Button
              size="icon-sm"
              variant="outline"
              aria-label="Reset context example"
              onClick={reset}
              disabled={messages.length === 2 && !details() && peek === 36}
            >
              <RotateCwIcon />
            </Button>
          </CardAction>
        </CardHeader>
        <MessageScroller class="h-60 border-y">
          <MessageScrollerViewport style={{ height: '240px', overflowY: 'auto' }}>
            <MessageScrollerContent class="gap-2 p-3">
              {messages.map((text, i) => (
                <MessageScrollerItem
                  key={i}
                  messageId={'line-' + i}
                  scrollAnchor={i % 2 === 0}
                  style={{ minHeight: '48px' }}
                >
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
                    disabled={messages.length >= transcript.length}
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
              <input
                class="min-w-0 flex-1"
                type="range"
                min="0"
                max="96"
                value={peek}
                aria-label="Previous context peek"
                onInput={event => {
                  peek = event.currentTarget.valueAsNumber
                }}
              />
              <output class="text-xs">{peek} px</output>
              <InputGroupButton
                class="ms-auto"
                size="icon-sm"
                type="submit"
                variant="default"
                aria-label="Add question"
                disabled={messages.length >= transcript.length}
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
