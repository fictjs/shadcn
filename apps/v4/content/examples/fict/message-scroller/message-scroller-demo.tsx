import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from '@/components/ui/message-scroller'

export default function MessageScrollerDemo() {
  const notes = ['Ready for the walkthrough?', 'Yes, starting with the sidebar.', 'Can we use the compact layout?', 'I will switch it now.', 'The extra space helps.', 'I can see the chart labels too.', 'Great, saving this layout.', 'Thanks!']
  return (
    <MessageScrollerProvider autoScroll>
      <MessageScroller class="h-60 max-w-md rounded-xl border">
        <MessageScrollerViewport>
          <MessageScrollerContent class="gap-3 p-4">
            {notes.map((note, i) => (
              <MessageScrollerItem key={i} messageId={'note-' + i} scrollAnchor={i % 2 === 0}>
                <Bubble align={i % 2 ? 'end' : 'start'} variant={i % 2 ? 'default' : 'muted'} class={i % 2 ? 'ms-auto' : ''}>
                  <BubbleContent>{note}</BubbleContent>
                </Bubble>
              </MessageScrollerItem>
            ))}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton direction="start" />
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  )
}
