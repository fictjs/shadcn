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

export default function MessageScrollerPreviousContextExample() {
  let peek = $state(36)
  let messages = $state(transcript.slice(0, 6))
  function next() {
    const start = messages.length % transcript.length
    messages = [...messages, transcript[start], transcript[start + 1]]
  }
  return (
    <MessageScrollerProvider scrollMargin={24} scrollPreviousItemPeek={peek}>
      <div class="grid w-full max-w-md grid-cols-1 gap-3">
        <MessageScroller class="h-60 rounded-xl border">
          <MessageScrollerViewport style={{ height: '240px', overflowY: 'auto' }}>
            <MessageScrollerContent class="gap-2 p-3">
              {messages.map((text, i) => (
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
        <div class="flex flex-wrap items-center gap-3">
          <input type="range" min="0" max="96" value={peek} aria-label="Previous context peek" onInput={event => { peek = event.currentTarget.valueAsNumber }} />
          <output>{peek} px</output>
          <Button size="sm" onClick={next}>Add question</Button>
        </div>
      </div>
    </MessageScrollerProvider>
  )
}
