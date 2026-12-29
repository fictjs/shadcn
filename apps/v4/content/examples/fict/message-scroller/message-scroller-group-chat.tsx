import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Marker, MarkerContent } from '@/components/ui/marker'
import { Message, MessageAvatar, MessageContent, MessageHeader } from '@/components/ui/message'
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from '@/components/ui/message-scroller'

const transcript = [
  'What is left for launch?', 'The theme switcher and a keyboard review.',
  'Who can review the sidebar?', 'Kai is available this morning.',
  'Can we keep the smaller icons?', 'Yes. The hit targets are still large enough.',
  'How does the new form look?', 'Labels and help text now fit on narrow screens.',
  'Did we fix the export?', 'The CSV download has the right column names.',
  'Can I test the preview?', 'Yes, the build is ready.',
]

export default function MessageScrollerGroupChatExample() {
  const names = ['Avery', 'Kai', 'Quinn']
  return (
    <MessageScrollerProvider>
      <div class="grid w-full max-w-md gap-3">
        <MessageScroller class="h-60 rounded-xl border">
          <MessageScrollerViewport style={{ height: '240px', overflowY: 'auto' }}>
            <MessageScrollerContent class="gap-2 p-3">
              {transcript.map((text, i) => (
                <MessageScrollerItem key={i} messageId={'post-' + i} scrollAnchor={i === 0 || i === 6}>
                  {i === 0 || i === 6 ? (
                    <Marker variant="separator">
                      <MarkerContent>{i === 0 ? 'Channel created' : 'Sam joined the channel'}</MarkerContent>
                    </Marker>
                  ) : null}
                  <Message>
                    <MessageAvatar>{names[i % names.length].slice(0, 1)}</MessageAvatar>
                    <MessageContent>
                      <MessageHeader>{names[i % names.length]}</MessageHeader>
                      <Bubble variant="muted"><BubbleContent>{text}</BubbleContent></Bubble>
                    </MessageContent>
                  </Message>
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
