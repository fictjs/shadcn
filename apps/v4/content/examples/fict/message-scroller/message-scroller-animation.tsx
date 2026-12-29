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

export default function MessageScrollerAnimationExample() {
  let preset = $state('fade')
  let messages = $state(transcript.slice(0, 6))
  function append() {
    messages = [...messages, transcript[messages.length % transcript.length]]
  }
  function enter(node: HTMLDivElement | null) {
    if (!node || typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const transform = preset === 'pop' ? 'scale(.8)' : preset === 'slide' ? 'translateY(16px)' : 'none'
    node.animate([{ opacity: 0, transform }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' })
  }
  return (
    <MessageScrollerProvider autoScroll>
      <div class="grid w-full max-w-md gap-3">
        <MessageScroller class="h-60 rounded-xl border">
          <MessageScrollerViewport style={{ height: '240px', overflowY: 'auto' }}>
            <MessageScrollerContent class="gap-2 p-3">
              {messages.map((text, i) => (
                <MessageScrollerItem key={i} ref={enter} messageId={'line-' + i} scrollAnchor={i % 2 === 0} style={{ minHeight: '48px' }}>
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
        <div class="flex flex-wrap gap-2">
          <NativeSelect aria-label="Animation preset" onChange={event => { preset = event.currentTarget.value }}>
            <NativeSelectOption value="fade">Fade</NativeSelectOption>
            <NativeSelectOption value="pop">Pop</NativeSelectOption>
            <NativeSelectOption value="slide">Slide</NativeSelectOption>
          </NativeSelect>
          <Button size="sm" onClick={append}>Send next message</Button>
        </div>
      </div>
    </MessageScrollerProvider>
  )
}
