import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport, useMessageScrollerScrollable, useMessageScrollerVisibility } from '@/components/ui/message-scroller'

const transcript = [
  'What is left for launch?', 'The theme switcher and a keyboard review.',
  'Who can review the sidebar?', 'Kai is available this morning.',
  'Can we keep the smaller icons?', 'Yes. The hit targets are still large enough.',
  'How does the new form look?', 'Labels and help text now fit on narrow screens.',
  'Did we fix the export?', 'The CSV download has the right column names.',
  'Can I test the preview?', 'Yes, the build is ready.',
]

function ScrollState() {
  const edges = useMessageScrollerScrollable()
  const visibility = useMessageScrollerVisibility()
  return (
    <dl class="grid grid-cols-[auto_1fr] gap-2 text-xs">
      <dt>Location</dt><dd>{!edges.start ? 'Top' : !edges.end ? 'Bottom' : 'Middle'}</dd>
      <dt>Current turn</dt><dd>{visibility.currentAnchorId ?? 'None'}</dd>
      <dt>Visible</dt><dd>{visibility.visibleMessageIds.join(', ')}</dd>
    </dl>
  )
}

export default function MessageScrollerStateExample() {
  return (
    <MessageScrollerProvider scrollPreviousItemPeek={0}>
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
        <ScrollState />
      </div>
    </MessageScrollerProvider>
  )
}
