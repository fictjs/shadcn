import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

export default function InputGroupTooltipExample() {
  return (
    <TooltipProvider>
      <InputGroup class="max-w-sm">
        <InputGroupInput aria-label="API token" type="password" placeholder="API token" autoComplete="off" />
        <InputGroupAddon align="inline-end">
          <Tooltip>
            <TooltipTrigger asChild><InputGroupButton aria-label="Token help">?</InputGroupButton></TooltipTrigger>
            <TooltipContent>Generate a token in Developer settings.</TooltipContent>
          </Tooltip>
        </InputGroupAddon>
      </InputGroup>
    </TooltipProvider>
  )
}
