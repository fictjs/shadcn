import { $state } from 'fict'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'
import { Message, MessageContent, MessageGroup } from '@/components/ui/message'
import { ArrowUpIcon, PlusIcon } from '@/lib/example-icons'

const suggestions = [
  { title: 'Add a loading state', answer: 'Use Skeleton while you load the first page.' },
  { title: 'Display a warning', answer: 'Use Alert with a clear title and description.' },
  { title: 'Collect a date', answer: 'Use DatePicker with a visible label.' },
  { title: 'Show an activity log', answer: 'Group related operations under a TraceCollapsible.' },
  { title: 'Browse large lists', answer: 'Pair Table and Pagination to split the results.' },
  { title: 'Render a reply', answer: 'Use MessageContent inside Message for each turn.' },
]

export default function SuggestionDemoExample() {
  let files = $state<string[]>([])
  function attach(event: Event) {
    const input = event.currentTarget as HTMLInputElement
    files = [...files, ...Array.from(input.files ?? [], file => file.name)]
    input.value = ''
  }
  function browse(event: MouseEvent) {
    const button = event.currentTarget as HTMLButtonElement
    button.form?.querySelector<HTMLInputElement>('input[type=file]')?.click()
  }
  let text = $state('')
  let submitted = $state<string[]>([])
  let prompt = $state('')
  function reply() {
    const choice = suggestions.find(item => item.title === prompt)
    return choice?.answer ?? 'Choose one of the sample questions for a local answer.'
  }
  function send(value: string) {
    if (!value.trim()) return
    submitted = files
    files = []
    prompt = value.trim()
    text = ''
  }
  function input(event: Event) {
    text = (event.currentTarget as HTMLTextAreaElement).value
  }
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
              {submitted.length > 0 && <p class="text-xs text-muted-foreground break-all">{submitted.join(', ')}</p>}
              <Bubble align="end" variant="muted">
                <BubbleContent>{prompt}</BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>
          <Message>
            <MessageContent>
              <p aria-live="polite">{reply()}</p>
            </MessageContent>
          </Message>
        </MessageGroup>
      )}
      <div class="flex flex-wrap gap-2" aria-label="Suggestions" role="group">
        {suggestions.map(item => (
          <Button key={item.title} size="sm" variant="outline" class="rounded-full" onClick={() => send(item.title)}>
            {item.title}
          </Button>
        ))}
      </div>
      <form onSubmit={submit} class="grid gap-2">
        <input type="file" multiple hidden aria-label="Choose attachments" onChange={attach} />
        {files.length > 0 && (
          <div class="flex min-w-0 flex-wrap items-center gap-2 text-xs">
            <span class="min-w-0 break-all">{files.join(', ')}</span>
            <button
              type="button"
              class="rounded-sm px-2 py-1 underline focus-visible:ring-2"
              onClick={() => {
                files = []
              }}
            >
              Remove files
            </button>
          </div>
        )}
        <InputGroup>
          <InputGroupTextarea
            placeholder="Ask about a component…"
            aria-label="Prompt"
            value={text}
            onInput={input}
            onKeyDown={keyDown}
          />
          <InputGroupAddon align="block-end">
            <InputGroupButton variant="outline" size="icon-sm" aria-label="Attach files" onClick={browse}>
              <PlusIcon />
            </InputGroupButton>
            <InputGroupButton
              type="submit"
              size="icon-sm"
              aria-label="Send"
              class="ms-auto"
              disabled={!text.trim()}
              variant="default"
            >
              <ArrowUpIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  )
}
