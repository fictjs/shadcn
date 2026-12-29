import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport, useMessageScroller } from '@/components/ui/message-scroller'

const transcript = [
  'What is left for launch?', 'The theme switcher and a keyboard review.',
  'Who can review the sidebar?', 'Kai is available this morning.',
  'Can we keep the smaller icons?', 'Yes. The hit targets are still large enough.',
  'How does the new form look?', 'Labels and help text now fit on narrow screens.',
  'Did we fix the export?', 'The CSV download has the right column names.',
  'Can I test the preview?', 'Yes, the build is ready.',
]

function OpeningPosition() {
  const commands = useMessageScroller()
  return (
    <div class="flex flex-wrap gap-2">
      <Button size="sm" variant="outline" onClick={() => commands.scrollToStart()}>Start</Button>
      <Button size="sm" variant="outline" onClick={() => commands.scrollToMessage('line-10', { scrollMargin: 64 })}>Last question</Button>
      <Button size="sm" variant="outline" onClick={() => commands.scrollToEnd()}>End</Button>
    </div>
  )
}

export default function MessageScrollerOpeningPositionExample() {
  return (
    <MessageScrollerProvider defaultScrollPosition="last-anchor">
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
        <OpeningPosition />
      </div>
    </MessageScrollerProvider>
  )
}
