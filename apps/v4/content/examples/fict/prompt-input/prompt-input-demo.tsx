import { $state } from 'fict'
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentMedia,
  AttachmentTitle,
} from '@/components/ui/attachment'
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
import { ArrowUpIcon, ChevronDownIcon, FileTextIcon, PlusIcon, XIcon } from '@/lib/example-icons'

function FileAttachment(props: { file: { id: number; name: string }; remove: (id: number) => void }) {
  const { file, remove } = props
  return (
    <Attachment size="sm">
      <AttachmentMedia>
        <FileTextIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>{file.name}</AttachmentTitle>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction aria-label={'Remove ' + file.name} onClick={() => remove(file.id)}>
          <XIcon />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  )
}

export default function PromptInputDemoExample() {
  let text = $state('')
  let model = $state('GPT-5')
  let effort = $state('Medium')
  let sent = $state('')
  let files = $state<{ id: number; name: string }[]>([])
  let serial = 0
  function attach(event: Event) {
    const input = event.currentTarget as HTMLInputElement
    const selected = Array.from(input.files ?? [], file => ({ id: ++serial, name: file.name }))
    files = [...files, ...selected]
    input.value = ''
  }
  function remove(id: number) {
    files = files.filter(item => item.id !== id)
  }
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
    sent =
      model +
      ' · ' +
      effort +
      ' effort' +
      ' · ' +
      files.length +
      (files.length === 1 ? ' file' : ' files') +
      ' · ' +
      text.trim()
    text = ''
    files = []
  }
  return (
    <form class="grid w-full max-w-lg gap-3" onSubmit={submit}>
      <input
        class="sr-only"
        name="attachments"
        type="file"
        aria-label="Select files"
        multiple
        tabIndex={-1}
        onChange={attach}
      />
      <InputGroup>
        {files.length > 0 && (
          <InputGroupAddon align="block-start" class="flex-wrap">
            {files.map(file => (
              <FileAttachment key={file.id} file={file} remove={remove} />
            ))}
          </InputGroupAddon>
        )}
        <InputGroupTextarea
          aria-label="Prompt"
          placeholder="Ask about your project…"
          value={text}
          onInput={change}
          onKeyDown={keyDown}
        />
        <InputGroupAddon align="block-end" class="flex-wrap">
          <InputGroupButton
            size="icon-sm"
            variant="outline"
            aria-label="Attach files"
            onClick={event => {
              const button = event.currentTarget as HTMLButtonElement
              button.form?.querySelector<HTMLInputElement>('input[type=file]')?.click()
            }}
          >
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
