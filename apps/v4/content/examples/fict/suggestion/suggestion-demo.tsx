import { $state } from 'fict'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'
import { Message, MessageContent, MessageGroup } from '@/components/ui/message'

const suggestions = [
  { title: 'Add a loading state', answer: 'Use Skeleton while you load the first page.' },
  { title: 'Display a warning', answer: 'Use Alert with a clear title and description.' },
  { title: 'Collect a date', answer: 'Use DatePicker with a visible label.' },
  { title: 'Show an activity log', answer: 'Group related operations under a TraceCollapsible.' },
  { title: 'Browse large lists', answer: 'Pair Table and Pagination to split the results.' },
  { title: 'Render a reply', answer: 'Use MessageContent inside Message for each turn.' },
]

export default function SuggestionDemoExample() {
  let text = $state('')
  let prompt = $state('')
  function reply() {
    const choice = suggestions.find(item => item.title === prompt)
    return choice?.answer ?? 'Choose one of the sample questions for a local answer.'
  }
  function send(value: string) {
    if (!value.trim()) return
    prompt = value.trim()
    text = ''
  }
  function input(event: Event) { text = (event.currentTarget as HTMLTextAreaElement).value }
  function keyDown(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
    event.preventDefault()
    send(text)
  }
  function submit(event: SubmitEvent) {
    event.preventDefault()
    send(text)
  }
  return (
    <div class="grid w-full max-w-lg gap-4 text-sm">
      {prompt && (
        <MessageGroup>
          <Message align="end">
            <MessageContent>
              <Bubble align="end" variant="muted"><BubbleContent>{prompt}</BubbleContent></Bubble>
            </MessageContent>
          </Message>
          <Message><MessageContent><p aria-live="polite">{reply()}</p></MessageContent></Message>
        </MessageGroup>
      )}
      <div class="flex flex-wrap gap-2" aria-label="Suggestions" role="group">
        {suggestions.map(item => (
          <Button key={item.title} size="sm" variant="outline" class="rounded-full" onClick={() => send(item.title)}>
            {item.title}
          </Button>
        ))}
      </div>
      <form onSubmit={submit}>
        <InputGroup>
          <InputGroupTextarea placeholder="Ask about a component…" aria-label="Prompt" value={text} onInput={input} onKeyDown={keyDown} />
          <InputGroupAddon align="block-end">
            <InputGroupButton type="submit" class="ms-auto" disabled={!text.trim()} variant="default">Send</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  )
}
