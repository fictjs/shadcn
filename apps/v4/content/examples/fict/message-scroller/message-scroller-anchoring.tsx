import { $state } from 'fict'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from '@/components/ui/message-scroller'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'

const transcript = [
  'What is left for launch?', 'The theme switcher and a keyboard review.',
  'Who can review the sidebar?', 'Kai is available this morning.',
  'Can we keep the smaller icons?', 'Yes. The hit targets are still large enough.',
  'How does the new form look?', 'Labels and help text now fit on narrow screens.',
  'Did we fix the export?', 'The CSV download has the right column names.',
  'Can I test the preview?', 'Yes, the build is ready.',
]

export default function MessageScrollerAnchoringExample() {
  let role = $state('user')
  let turns = $state(transcript.slice(0, 6).map((text, i) => ({ text, anchor: i % 2 === 0 })))
  function next() {
    const first = turns.length % transcript.length
    turns = [
      ...turns,
      { text: transcript[first], anchor: role === 'user' },
      { text: transcript[first + 1], anchor: role === 'assistant' },
    ]
  }
  return (
    <MessageScrollerProvider scrollPreviousItemPeek={20}>
      <div class="grid w-full max-w-md gap-3">
        <MessageScroller class="h-60 rounded-xl border">
          <MessageScrollerViewport style={{ height: '240px', overflowY: 'auto' }}>
            <MessageScrollerContent class="gap-2 p-3">
              {turns.map((turn, i) => (
                <MessageScrollerItem key={i} messageId={'line-' + i} scrollAnchor={turn.anchor} style={{ minHeight: '48px' }}>
                  <Bubble variant={i % 2 ? 'muted' : 'default'} align={i % 2 ? 'start' : 'end'} class={i % 2 ? '' : 'ms-auto'}>
                    <BubbleContent>{turn.text}</BubbleContent>
                  </Bubble>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton direction="start" />
          <MessageScrollerButton direction="end" />
        </MessageScroller>
        <div class="flex gap-2">
          <NativeSelect aria-label="Anchor new turns" onChange={event => { role = event.currentTarget.value }}>
            <NativeSelectOption value="user">Question</NativeSelectOption>
            <NativeSelectOption value="assistant">Answer</NativeSelectOption>
          </NativeSelect>
          <Button size="sm" onClick={next}>Next turn</Button>
        </div>
      </div>
    </MessageScrollerProvider>
  )
}
