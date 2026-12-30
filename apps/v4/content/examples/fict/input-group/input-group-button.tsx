import { useClipboard } from '@fictjs/hooks'
import { $state } from 'fict'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CheckIcon, CopyIcon, InfoIcon, StarIcon } from '@/lib/example-icons'

const address = 'https://x.com/shadcn'

export default function InputGroupButtonExample() {
  const clipboard = useClipboard({ copiedDuring: 2000 })
  let failed = $state(false)
  let favorite = $state(false)
  async function copy() {
    failed = !(await clipboard.copy(address))
  }

  return (
    <div class="grid w-full max-w-sm gap-6">
      <InputGroup>
        <InputGroupInput value={address} readOnly aria-label="Profile URL" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton aria-label="Copy" size="icon-xs" onClick={copy}>
            {clipboard.copied() ? <CheckIcon /> : <CopyIcon />}
          </InputGroupButton>
          <span class="sr-only" role="status">{failed ? 'Copy failed' : clipboard.copied() ? 'Copied' : ''}</span>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup class="[--radius:9999px]">
        <InputGroupAddon>
          <Popover>
            <PopoverTrigger asChild>
              <InputGroupButton aria-label="Connection info" size="icon-xs" variant="secondary">
                <InfoIcon />
              </InputGroupButton>
            </PopoverTrigger>
            <PopoverContent align="start" class="flex flex-col gap-1 rounded-xl text-sm">
              <strong>Your connection is not secure.</strong>
              <p>You should not enter any sensitive information on this site.</p>
            </PopoverContent>
          </Popover>
        </InputGroupAddon>
        <InputGroupAddon class="pl-1.5 text-muted-foreground">https://</InputGroupAddon>
        <InputGroupInput aria-label="Website domain" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            aria-label="Favorite"
            aria-pressed={favorite}
            size="icon-xs"
            onClick={() => { favorite = !favorite }}
          >
            <StarIcon class={favorite ? 'fill-blue-600 stroke-blue-600' : ''} />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput placeholder="Type to search..." aria-label="Search" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton variant="secondary">Search</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
