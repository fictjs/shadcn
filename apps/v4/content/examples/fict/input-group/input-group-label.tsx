import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { InfoIcon } from '@/lib/component-icons'

export default function InputGroupLabelExample() {
  return (
    <TooltipProvider delayDuration={0}>
      <div class="grid w-full max-w-sm gap-4">
        <InputGroup>
          <InputGroupInput id="username" placeholder="shadcn" aria-label="Username" />
          <InputGroupAddon>
            <Label for="username">@</Label>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <InputGroupInput type="email" id="contact-email" placeholder="shadcn@vercel.com" />
          <InputGroupAddon align="block-start">
            <Label for="contact-email" class="me-auto text-foreground">
              Email
            </Label>
            <Tooltip>
              <TooltipTrigger asChild>
                <InputGroupButton aria-label="Help" class="rounded-full" size="icon-xs">
                  <InfoIcon />
                </InputGroupButton>
              </TooltipTrigger>
              <TooltipContent>We'll use this to send you notifications.</TooltipContent>
            </Tooltip>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </TooltipProvider>
  )
}
