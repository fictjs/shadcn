import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

export default function InputGroupWithTooltipExample() {
  return (
    <TooltipProvider>
      <InputGroup class="max-w-sm">
        <InputGroupAddon>
          <Tooltip>
            <TooltipTrigger asChild><InputGroupButton aria-label="Price details">USD</InputGroupButton></TooltipTrigger>
            <TooltipContent side="bottom">Prices include sales tax.</TooltipContent>
          </Tooltip>
        </InputGroupAddon>
        <InputGroupInput type="number" min="0" aria-label="Budget" placeholder="Monthly budget" />
        <InputGroupAddon align="inline-end">/ month</InputGroupAddon>
      </InputGroup>
    </TooltipProvider>
  )
}
