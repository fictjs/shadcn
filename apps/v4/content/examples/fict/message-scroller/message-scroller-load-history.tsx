import { $state } from 'fict'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from '@/components/ui/message-scroller'

const transcript = [
  'What is left for launch?', 'The theme switcher and a keyboard review.',
  'Who can review the sidebar?', 'Kai is available this morning.',
  'Can we keep the smaller icons?', 'Yes. The hit targets are still large enough.',
  'How does the new form look?', 'Labels and help text now fit on narrow screens.',
  'Did we fix the export?', 'The CSV download has the right column names.',
  'Can I test the preview?', 'Yes, the build is ready.',
]

export default function MessageScrollerLoadHistoryExample() {
  let start = $state(6)
  return (
    <MessageScrollerProvider defaultScrollPosition="start">
      <div class="grid w-full max-w-md gap-3">
        <Button size="sm" variant="outline" disabled={start === 0} onClick={() => { start = Math.max(0, start - 3) }}>
          {start === 0 ? 'Beginning of conversation' : 'Load previous messages'}
        </Button>
        <MessageScroller class="h-60 rounded-xl border">
          <MessageScrollerViewport style={{ height: '240px', overflowY: 'auto' }} preserveScrollOnPrepend>
            <MessageScrollerContent class="gap-2 p-3">
              {transcript.slice(start).map(text => (
                <MessageScrollerItem key={text} messageId={text} style={{ minHeight: '48px' }}>
                  <Bubble variant="muted"><BubbleContent>{text}</BubbleContent></Bubble>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton direction="start" />
          <MessageScrollerButton direction="end" />
        </MessageScroller>
      </div>
    </MessageScrollerProvider>
  )
}
