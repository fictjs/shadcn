import { $state } from 'fict'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { ArrowUpIcon, MessageCircleDashedIcon, RotateCwIcon } from '@/lib/example-icons'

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

export default function MessageScrollerAnchoringExample() {
  let role = $state('user')
  let messages = $state<string[]>([])
  function reset() {
    messages = []
  }
  function change(next: string) {
    if (next === 'user' || next === 'assistant') {
      role = next
      reset()
    }
  }
  function next() {
    if (messages.length < transcript.length) messages = transcript.slice(0, messages.length + 1)
  }
  return (
    <MessageScrollerProvider scrollPreviousItemPeek={20}>
      <Card class="w-full max-w-md">
        <CardHeader>
          <CardTitle>Anchoring turns</CardTitle>
          <CardDescription>Choose which role settles near the top edge.</CardDescription>
          <CardAction>
            <Button
              size="icon-sm"
              variant="outline"
              aria-label="Reset anchored turns"
              onClick={reset}
              disabled={messages.length === 0}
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
                    <EmptyTitle>No anchored messages yet</EmptyTitle>
                    <EmptyDescription>Send the first message to start.</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
              {messages.map((text, i) => (
                <MessageScrollerItem
                  key={i}
                  messageId={'line-' + i}
                  scrollAnchor={role === 'user' ? i % 2 === 0 : i % 2 === 1}
                  style={{ minHeight: '48px' }}
                >
                  <Bubble
                    variant={i % 2 ? 'muted' : 'default'}
                    align={i % 2 ? 'start' : 'end'}
                    class={i % 2 ? '' : 'ms-auto'}
                  >
                    <BubbleContent>{text}</BubbleContent>
                  </Bubble>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton direction="start" />
          <MessageScrollerButton direction="end" />
        </MessageScroller>
        <div class="flex flex-wrap gap-2 px-4">
          <ToggleGroup type="single" aria-label="Select scroll anchor role" value={role} onValueChange={change}>
            <ToggleGroupItem value="user" aria-label="Anchor user messages">
              User
            </ToggleGroupItem>
            <ToggleGroupItem value="assistant" aria-label="Anchor assistant messages">
              Assistant
            </ToggleGroupItem>
          </ToggleGroup>
          <Button
            class="ms-auto"
            size="icon-sm"
            disabled={messages.length === transcript.length}
            aria-label="Send message"
            onClick={next}
          >
            <ArrowUpIcon />
          </Button>
        </div>
      </Card>
    </MessageScrollerProvider>
  )
}
