import { $state } from 'fict'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Message, MessageContent, MessageFooter } from '@/components/ui/message'

export default function MessageActionsExample() {
  const answer = 'Press Enter to send your message.'
  let feedback = $state(0)
  let copied = $state(false)
  let notice = $state('')
  function vote(value: number) {
    feedback = feedback === value ? 0 : value
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(answer)
      copied = true
      notice = ''
    } catch {
      notice = 'Select the text and copy it manually.'
    }
  }
  return (
    <Message class="max-w-md">
      <MessageContent>
        <Bubble variant="muted"><BubbleContent>{answer}</BubbleContent></Bubble>
        <MessageFooter>
          <Button size="xs" variant="ghost" onClick={copy}>{copied ? 'Copied' : 'Copy'}</Button>
          <Button size="xs" variant="ghost" aria-pressed={feedback === 1} onClick={() => vote(1)}>Helpful</Button>
          <Button size="xs" variant="ghost" aria-pressed={feedback === -1} onClick={() => vote(-1)}>Unhelpful</Button>
          <span role="status">{notice}</span>
        </MessageFooter>
      </MessageContent>
    </Message>
  )
}
