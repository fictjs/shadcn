import { $state } from 'fict'
import { ButtonGroup, ButtonGroupText } from '@/components/ui/button-group'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Toaster, toast } from '@/components/ui/sonner'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { CalendarChevronDownIcon, RegistryInfoIcon, StarIcon } from '@/lib/example-icons'

export default function InputGroupWithTooltip() {
  let country = $state('+1')
  function setCountry(value: string) {
    country = value
  }
  let starred = $state(false)
  function favorite() {
    starred = !starred
    toast(starred ? 'Added to favorites' : 'Removed from favorites')
  }
  return (
    <TooltipProvider delayDuration={0}>
      <Toaster>
        <FieldGroup class="w-full max-w-sm">
          <Field>
            <FieldLabel for="input-tooltip-20">Tooltip</FieldLabel>
            <InputGroup>
              <InputGroupInput id="input-tooltip-20" />
              <InputGroupAddon align="inline-end">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <InputGroupButton class="rounded-full" size="icon-xs" aria-label="More information">
                      <RegistryInfoIcon />
                    </InputGroupButton>
                  </TooltipTrigger>
                  <TooltipContent>This is content in a tooltip.</TooltipContent>
                </Tooltip>
              </InputGroupAddon>
            </InputGroup>
            <FieldDescription>This is a description of the input group.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel for="input-dropdown-21">Dropdown</FieldLabel>
            <InputGroup>
              <InputGroupInput id="input-dropdown-21" />
              <InputGroupAddon>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <InputGroupButton class="text-muted-foreground tabular-nums">
                      {country} <CalendarChevronDownIcon />
                    </InputGroupButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" class="min-w-16" sideOffset={10} alignOffset={-8}>
                    <DropdownMenuItem onSelect={() => setCountry('+1')}>+1</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setCountry('+44')}>+44</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setCountry('+46')}>+46</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </InputGroupAddon>
            </InputGroup>
            <FieldDescription>This is a description of the input group.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel for="input-secure-19">Popover</FieldLabel>
            <InputGroup>
              <InputGroupAddon>
                <Popover>
                  <PopoverTrigger asChild>
                    <InputGroupButton variant="secondary" size="icon-xs" aria-label="Connection security">
                      <RegistryInfoIcon />
                    </InputGroupButton>
                  </PopoverTrigger>
                  <PopoverContent align="start">
                    <PopoverHeader>
                      <PopoverTitle>Your connection is not secure.</PopoverTitle>
                      <PopoverDescription>
                        You should not enter any sensitive information on this site.
                      </PopoverDescription>
                    </PopoverHeader>
                  </PopoverContent>
                </Popover>
              </InputGroupAddon>
              <InputGroupAddon class="ps-1 text-muted-foreground">https://</InputGroupAddon>
              <InputGroupInput id="input-secure-19" />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-xs"
                  aria-label="Add to favorites"
                  aria-pressed={starred}
                  onClick={favorite}
                >
                  <StarIcon class={starred ? 'fill-current' : ''} />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <FieldDescription>This is a description of the input group.</FieldDescription>
          </Field>

          <Field>
            <FieldLabel for="url">Button Group</FieldLabel>
            <ButtonGroup>
              <ButtonGroupText>https://</ButtonGroupText>
              <InputGroup>
                <InputGroupInput id="url" />
                <InputGroupAddon align="inline-end">
                  <RegistryInfoIcon />
                </InputGroupAddon>
              </InputGroup>
              <ButtonGroupText>.com</ButtonGroupText>
            </ButtonGroup>
            <FieldDescription>This is a description of the input group.</FieldDescription>
          </Field>

          <InputGroup class="max-w-sm">
            <InputGroupAddon>
              <Tooltip>
                <TooltipTrigger asChild>
                  <InputGroupButton aria-label="Price details">USD</InputGroupButton>
                </TooltipTrigger>
                <TooltipContent side="bottom">Prices include sales tax.</TooltipContent>
              </Tooltip>
            </InputGroupAddon>
            <InputGroupInput type="number" min="0" aria-label="Budget" placeholder="Monthly budget" />
            <InputGroupAddon align="inline-end">/ month</InputGroupAddon>
          </InputGroup>
        </FieldGroup>
      </Toaster>
    </TooltipProvider>
  )
}

/*
Adapted from shadcn/ui, https://github.com/shadcn-ui/ui
MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
