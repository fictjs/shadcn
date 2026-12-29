import { $state, onDestroy } from 'fict'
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

export default function MessageScrollerStreamingExample() {
  const answer = 'Open the preview in a new tab. Test the menu using both pointer and keyboard. Verify the tablet layout before sharing the link.'
  let streaming = $state(false)
  let replies = $state<string[]>([])
  let timer: ReturnType<typeof setInterval> | undefined
  function send() {
    replies = [...replies, '']
    streaming = true
    let length = 0
    timer = setInterval(() => {
      length += 4
      replies = [...replies.slice(0, -1), answer.slice(0, length)]
      if (length >= answer.length) {
        clearInterval(timer)
        streaming = false
      }
    }, 30)
  }
  onDestroy(() => clearInterval(timer))
  return (
    <MessageScrollerProvider autoScroll>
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
              {replies.map((reply, i) => (
                <MessageScrollerItem key={i} messageId={'reply-' + i}>
                  <Bubble variant="outline"><BubbleContent>{reply}</BubbleContent></Bubble>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton direction="start" />
          <MessageScrollerButton direction="end" />
        </MessageScroller>
        <Button size="sm" disabled={streaming} onClick={send}>{streaming ? 'Receiving reply' : 'Stream next reply'}</Button>
      </div>
    </MessageScrollerProvider>
  )
}
