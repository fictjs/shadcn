import { $state } from 'fict'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import {
  animateMessage,
  MESSAGE_ANIMATIONS,
  type MessageAnimationId,
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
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

export default function MessageScrollerAnimationExample() {
  let preset = $state<MessageAnimationId>('fade')
  let messages = $state<string[]>([])
  function append() {
    messages = transcript.slice(0, messages.length + 1)
  }
  function enter(node: HTMLDivElement | null) {
    if (node) animateMessage(node, preset)
  }
  function change(event: Event) {
    const value = (event.currentTarget as HTMLSelectElement).value
    if (Object.hasOwn(MESSAGE_ANIMATIONS, value)) preset = value as MessageAnimationId
  }
  return (
    <MessageScrollerProvider autoScroll>
      <Card class="w-full max-w-md">
        <CardHeader>
          <CardTitle>Message animation</CardTitle>
          <CardDescription>Compare user message entrances as the conversation grows.</CardDescription>
          <CardAction>
            <Button
              size="icon-sm"
              variant="outline"
              aria-label="Reset animated messages"
              onClick={() => {
                messages = []
              }}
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
                    <EmptyTitle>No messages yet</EmptyTitle>
                    <EmptyDescription>Send the first message to start.</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
              {messages.map((text, i) => (
                <MessageScrollerItem
                  key={i}
                  messageId={'line-' + i}
                  scrollAnchor={i % 2 === 0}
                  style={{ minHeight: '48px' }}
                >
                  <div ref={i % 2 === 0 ? enter : undefined} data-message-motion={i % 2 === 0 ? preset : undefined}>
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
          <MessageScrollerButton direction="end" />
        </MessageScroller>
        <div class="flex flex-wrap gap-2 px-4">
          <NativeSelect aria-label="Animation preset" value={preset} onChange={change}>
            {Object.values(MESSAGE_ANIMATIONS).map(item => (
              <NativeSelectOption key={item.id} value={item.id}>
                {item.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <Button
            size="icon-sm"
            aria-label="Send next message"
            disabled={messages.length === transcript.length}
            class="ms-auto"
            onClick={append}
          >
            <ArrowUpIcon />
          </Button>
        </div>
      </Card>
    </MessageScrollerProvider>
  )
}
