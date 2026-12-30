import { $state } from 'fict'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'
import { ArrowUpIcon, ChevronDownIcon, PlusIcon } from '@/lib/example-icons'

export default function ModelSelectorDemoExample() {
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
  let model = $state('GPT-5')
  let effort = $state('Medium')
  let sent = $state('')
  function setModel(next: string) {
    model = next
  }
  function setEffort(next: string) {
    effort = next
  }
  function change(event: Event) {
    text = (event.currentTarget as HTMLTextAreaElement).value
  }
  function keyDown(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
    event.preventDefault()
    const field = event.currentTarget as HTMLTextAreaElement
    field.form?.requestSubmit()
  }
  function submit(event: SubmitEvent) {
    event.preventDefault()
    if (!text.trim()) return
    sent = model + ' · ' + effort + ' effort' + ' · ' + text.trim() + (files.length ? ' · ' + files.join(', ') : '')
    files = []
    text = ''
  }
  return (
    <form class="grid w-full max-w-lg gap-3" onSubmit={submit}>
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
          aria-label="Prompt"
          placeholder="Ask about your project…"
          value={text}
          onInput={change}
          onKeyDown={keyDown}
        />
        <InputGroupAddon align="block-end" class="flex-wrap">
          <InputGroupButton variant="outline" size="icon-sm" aria-label="Attach files" onClick={browse}>
            <PlusIcon />
          </InputGroupButton>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <InputGroupButton aria-label="Model settings">
                {model} · {effort} <ChevronDownIcon />
              </InputGroupButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuRadioGroup value={model} onValueChange={setModel}>
                <DropdownMenuGroup>
                  <DropdownMenuLabel>OpenAI</DropdownMenuLabel>
                  <DropdownMenuRadioItem value="GPT-5">GPT-5</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="GPT-5 mini">GPT-5 mini</DropdownMenuRadioItem>
                </DropdownMenuGroup>
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Anthropic</DropdownMenuLabel>
                  <DropdownMenuRadioItem value="Claude Sonnet 4.5">Claude Sonnet 4.5</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="Claude Haiku 4.5">Claude Haiku 4.5</DropdownMenuRadioItem>
                </DropdownMenuGroup>
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Effort</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={effort} onValueChange={setEffort}>
                {['Low', 'Medium', 'High'].map(value => (
                  <DropdownMenuRadioItem key={value} value={value}>
                    {value}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <InputGroupButton
            class="ms-auto"
            type="submit"
            size="icon-sm"
            aria-label="Send"
            variant="default"
            disabled={!text.trim()}
          >
            <ArrowUpIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <output class="text-sm break-words text-muted-foreground">{sent}</output>
    </form>
  )
}
