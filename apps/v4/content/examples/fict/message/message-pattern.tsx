import { $state } from 'fict'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Message, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader } from '@/components/ui/message'

export default function MessagePatternExample() {
  let question = $state('How do I start a development server?')
  let answer = $state('Run pnpm dev in your project directory.')
  let editing = $state(false)
  function save(event: SubmitEvent) {
    event.preventDefault()
    const next = String(new FormData(event.currentTarget as HTMLFormElement).get('question')).trim()
    if (!next) return
    question = next
    answer = next.toLowerCase().includes('build')
      ? 'Run pnpm build to create the production bundle.'
      : 'Run pnpm dev in your project directory.'
    editing = false
    feedback = 0
    copied = false
    notice = ''
  }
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
    <MessageGroup class="w-full max-w-lg">
      <Message align="end">
        <MessageContent>
          {editing ? (
            <form class="flex w-full gap-2" onSubmit={save}>
              <Input name="question" aria-label="Question" defaultValue={question} required />
              <Button type="submit">Save</Button>
            </form>
          ) : (
            <Bubble align="end" variant="muted"><BubbleContent>{question}</BubbleContent></Bubble>
          )}
          <MessageFooter class="flex-wrap">
            <Button variant="ghost" size="xs" onClick={() => { editing = !editing }}>{editing ? 'Cancel' : 'Edit'}</Button>
          </MessageFooter>
        </MessageContent>
      </Message>
      <Message>
        <MessageAvatar>AI</MessageAvatar>
        <MessageContent>
          <MessageHeader>Assistant</MessageHeader>
          <p class="text-sm">{answer}</p>
          <MessageFooter class="flex-wrap">
            <Button size="xs" variant="ghost" onClick={copy}>{copied ? 'Copied' : 'Copy'}</Button>
            <Button size="xs" variant="ghost" aria-pressed={feedback === 1} onClick={() => vote(1)}>Helpful</Button>
            <Button size="xs" variant="ghost" aria-pressed={feedback === -1} onClick={() => vote(-1)}>Unhelpful</Button>
            <span role="status">{notice}</span>
          </MessageFooter>
        </MessageContent>
      </Message>
    </MessageGroup>
  )
}
