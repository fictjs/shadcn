import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport, useMessageScroller, useMessageScrollerVisibility } from '@/components/ui/message-scroller'

const transcript = [
  'What is left for launch?', 'The theme switcher and a keyboard review.',
  'Who can review the sidebar?', 'Kai is available this morning.',
  'Can we keep the smaller icons?', 'Yes. The hit targets are still large enough.',
  'How does the new form look?', 'Labels and help text now fit on narrow screens.',
  'Did we fix the export?', 'The CSV download has the right column names.',
  'Can I test the preview?', 'Yes, the build is ready.',
]

function Outline() {
  const api = useMessageScroller()
  const visible = useMessageScrollerVisibility()
  return (
    <nav aria-label="Conversation outline" class="flex flex-wrap gap-1">
      {transcript.map((text, i) => i % 2 ? null : (
        <Button
          key={i} size="icon-sm" variant="outline" aria-label={text}
          aria-current={visible.currentAnchorId === 'line-' + i ? 'location' : undefined}
          class="aria-[current=location]:bg-muted"
          onClick={() => api.scrollToMessage('line-' + i, { scrollMargin: 12 })}
        >
          {i / 2 + 1}
        </Button>
      ))}
    </nav>
  )
}

export default function MessageScrollerVisibilityExample() {
  return (
    <MessageScrollerProvider scrollMargin={12} scrollPreviousItemPeek={16}>
      <div class="grid w-full max-w-md gap-3">
        <MessageScroller class="h-60 rounded-xl border">
          <MessageScrollerViewport style={{ height: '240px', overflowY: 'auto' }}>
            <MessageScrollerContent class="gap-2 p-3">
              {transcript.map((text, i) => (
                <MessageScrollerItem key={i} messageId={'line-' + i} scrollAnchor={i % 2 === 0} style={{ minHeight: '48px' }}>
                  <Bubble variant={i % 2 ? 'muted' : 'default'} align={i % 2 ? 'start' : 'end'} class={i % 2 ? '' : 'ms-auto'}>
                    <BubbleContent>{text}</BubbleContent>
                  </Bubble>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton direction="start" />
          <MessageScrollerButton direction="end" />
        </MessageScroller>
        <Outline />
      </div>
    </MessageScrollerProvider>
  )
}
