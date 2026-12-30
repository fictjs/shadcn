import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { HelpCircleIcon, InfoIcon } from '@/lib/example-icons'

export default function InputGroupTooltipExample() {
  return (
    <TooltipProvider delayDuration={0}>
      <div class="grid w-full max-w-sm gap-4">
        <InputGroup>
          <InputGroupInput
            type="password"
            aria-label="Password"
            placeholder="Enter password"
            autoComplete="new-password"
          />
          <InputGroupAddon align="inline-end">
            <Tooltip>
              <TooltipTrigger asChild>
                <InputGroupButton aria-label="Info" class="rounded-full" size="icon-xs">
                  <InfoIcon />
                </InputGroupButton>
              </TooltipTrigger>
              <TooltipContent>Password must be at least 8 characters.</TooltipContent>
            </Tooltip>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <InputGroupInput type="email" aria-label="Email" placeholder="Your email address" />
          <InputGroupAddon align="inline-end">
            <Tooltip>
              <TooltipTrigger asChild>
                <InputGroupButton aria-label="Email help" class="rounded-full" size="icon-xs">
                  <HelpCircleIcon />
                </InputGroupButton>
              </TooltipTrigger>
              <TooltipContent>We'll use this to send you notifications.</TooltipContent>
            </Tooltip>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <InputGroupInput aria-label="API token" type="password" placeholder="Enter API key" autoComplete="off" />
          <InputGroupAddon>
            <Tooltip>
              <TooltipTrigger asChild>
                <InputGroupButton aria-label="Token help" class="rounded-full" size="icon-xs">
                  <HelpCircleIcon />
                </InputGroupButton>
              </TooltipTrigger>
              <TooltipContent side="left">Generate a token in Developer settings.</TooltipContent>
            </Tooltip>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </TooltipProvider>
  )
}
