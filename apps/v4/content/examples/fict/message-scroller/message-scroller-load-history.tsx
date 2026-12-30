import { $state } from 'fict'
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
import { RotateCwIcon } from '@/lib/example-icons'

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

export default function MessageScrollerLoadHistoryExample() {
  let start = $state(6)
  return (
    <MessageScrollerProvider defaultScrollPosition="start">
      <Card class="w-full max-w-md">
        <CardHeader>
          <CardTitle>Load history</CardTitle>
          <CardDescription>Prepend earlier messages without losing your place.</CardDescription>
          <CardAction>
            <Button
              size="icon-sm"
              variant="outline"
              aria-label="Reset loaded messages"
              onClick={() => {
                start = 6
              }}
              disabled={start === 6}
            >
              <RotateCwIcon />
            </Button>
          </CardAction>
        </CardHeader>
        <Button
          class="mx-4"
          size="sm"
          variant="outline"
          disabled={start === 0}
          onClick={() => {
            start = Math.max(0, start - 3)
          }}
        >
          {start === 0 ? 'Beginning of conversation' : 'Load previous messages'}
        </Button>
        <MessageScroller class="h-60 border-y">
          <MessageScrollerViewport style={{ height: '240px', overflowY: 'auto' }} preserveScrollOnPrepend>
            <MessageScrollerContent class="gap-2 p-3">
              {transcript.slice(start).map(text => (
                <MessageScrollerItem key={text} messageId={text} style={{ minHeight: '48px' }}>
                  <Bubble variant="muted">
                    <BubbleContent>{text}</BubbleContent>
                  </Bubble>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton direction="start" />
          <MessageScrollerButton direction="end" />
        </MessageScroller>
      </Card>
    </MessageScrollerProvider>
  )
}
