import { $state } from 'fict'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'

export default function ModelSelectorDemoExample() {
  let text = $state('')
  let model = $state('GPT-5')
  let effort = $state('Medium')
  let sent = $state('')
  function setModel(next: string) { model = next }
  function setEffort(next: string) { effort = next }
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
    sent = model + ' · ' + effort + ' effort' + ' · ' + text.trim()
    text = ''
  }
  return (
    <form class="grid w-full max-w-lg gap-3" onSubmit={submit}>
      <InputGroup>
        <InputGroupTextarea
          aria-label="Prompt"
          placeholder="Ask about your project…"
          value={text}
          onInput={change}
          onKeyDown={keyDown}
        />
        <InputGroupAddon align="block-end" class="flex-wrap">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <InputGroupButton aria-label="Model settings">{model} · {effort} ⌄</InputGroupButton>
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
                  <DropdownMenuRadioItem value="Claude Sonnet">Claude Sonnet</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="Claude Haiku">Claude Haiku</DropdownMenuRadioItem>
                </DropdownMenuGroup>
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Effort</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={effort} onValueChange={setEffort}>
                {['Low', 'Medium', 'High'].map(value => (
                  <DropdownMenuRadioItem key={value} value={value}>{value}</DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <InputGroupButton class="ms-auto" type="submit" variant="default" disabled={!text.trim()}>Send</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <output class="text-sm break-words text-muted-foreground">{sent}</output>
    </form>
  )
}
