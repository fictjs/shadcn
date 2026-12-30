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
  return (
    <div class="grid w-full max-w-md gap-4">
      <InputGroup>
        <InputGroupTextarea
          id="textarea-code-32"
          placeholder="console.log('Hello, world!');"
          class="min-h-[200px]"
        />
        <InputGroupAddon align="block-end" class="border-t">
          <InputGroupText>Line 1, Column 1</InputGroupText>
          <InputGroupButton size="sm" class="ml-auto" variant="default">
            Run <Icon icon={CornerDownLeftIcon} />
          </InputGroupButton>
        </InputGroupAddon>
        <InputGroupAddon align="block-start" class="border-b">
          <InputGroupText class="font-mono font-medium">
            <Icon icon={CodeIcon} />
            script.js
          </InputGroupText>
          <InputGroupButton class="ml-auto" size="icon-xs" aria-label="Reset editor">
            <Icon icon={RefreshCwIcon} />
          </InputGroupButton>
          <InputGroupButton variant="ghost" size="icon-xs" aria-label="Copy code">
            <Icon icon={CopyIcon} />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
