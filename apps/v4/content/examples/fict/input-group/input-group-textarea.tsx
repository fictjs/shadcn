import { useClipboard } from '@fictjs/hooks'
import { $state } from 'fict'
import {
  Code as CodeIcon,
  Copy as CopyIcon,
  CornerDownLeft as CornerDownLeftIcon,
  RefreshCw as RefreshCwIcon,
} from 'lucide'
import { Icon } from '@/components/ui/icon'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from '@/components/ui/input-group'

export default function InputGroupTextareaExample() {
  const clipboard = useClipboard({ copiedDuring: 2000 })
  let code = $state('')
  let failed = $state(false)
  let position = $state('Line 1, Column 1')

  function updatePosition(field: HTMLTextAreaElement) {
    const lines = field.value.slice(0, field.selectionStart).split('\n')
    position = 'Line ' + lines.length + ', Column ' + ((lines.at(-1)?.length ?? 0) + 1)
  }
  function reset(event: MouseEvent) {
    code = ''
    failed = false
    position = 'Line 1, Column 1'
    const group = (event.currentTarget as HTMLElement).closest('[data-slot=input-group]')
    group?.querySelector('textarea')?.focus()
  }
  async function copy() {
    failed = !(await clipboard.copy(code))
  }
  return (
    <div class="grid w-full max-w-md gap-4">
      <InputGroup>
        <InputGroupTextarea
          id="textarea-code-32"
          aria-label="JavaScript editor"
          value={code}
          onInput={event => { code = event.currentTarget.value; updatePosition(event.currentTarget) }}
          onKeyUp={event => updatePosition(event.currentTarget)}
          onClick={event => updatePosition(event.currentTarget)}
          placeholder="console.log('Hello, world!');"
          class="min-h-[200px]"
        />
        <InputGroupAddon align="block-end" class="border-t">
          <InputGroupText>{position}</InputGroupText>
          <InputGroupButton size="sm" class="ml-auto" variant="default">
            Run <Icon icon={CornerDownLeftIcon} />
          </InputGroupButton>
        </InputGroupAddon>
        <InputGroupAddon align="block-start" class="border-b">
          <InputGroupText class="font-mono font-medium">
            <Icon icon={CodeIcon} />
            script.js
          </InputGroupText>
          <InputGroupButton class="ml-auto" size="icon-xs" aria-label="Reset editor" onClick={reset}>
            <Icon icon={RefreshCwIcon} />
          </InputGroupButton>
          <InputGroupButton variant="ghost" size="icon-xs" aria-label="Copy code" onClick={copy} disabled={!code}>
            <Icon icon={CopyIcon} />
          </InputGroupButton>
          <span role="status" class="sr-only">{failed ? 'Copy failed' : clipboard.copied() && code === clipboard.text() ? 'Copied' : ''}</span>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
