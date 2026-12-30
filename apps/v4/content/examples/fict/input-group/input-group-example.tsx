import { $state } from 'fict'
import {
  ArrowUp as ArrowUpIcon,
  Check as CheckIcon,
  ChevronDown as ChevronDownIcon,
  Code as CodeIcon,
  Copy as CopyIcon,
  ExternalLink as ExternalLinkIcon,
  EyeOff as EyeOffIcon,
  Info as InfoIcon,
  Mail as MailIcon,
  Mic as MicIcon,
  Radio as RadioIcon,
  RefreshCw as RefreshCwIcon,
  Search as SearchIcon,
  Sparkles as SparklesIcon,
  Star as StarIcon,
  Trash as TrashIcon,
} from 'lucide'
import { Icon } from '@/components/ui/icon'
import { Toaster, toast } from '@/components/ui/sonner'

import { Example, ExampleWrapper } from '@/components/ui/example'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from '@/components/ui/input-group'
import { Kbd, KbdGroup } from '@/components/ui/kbd'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

function groupField(event: MouseEvent) {
  return (event.currentTarget as HTMLElement).closest('[data-slot=input-group]')
    ?.querySelector<HTMLInputElement | HTMLTextAreaElement>('[data-slot=input-group-control]')
}

async function copy(event: MouseEvent) {
  const field = groupField(event)
  if (!field?.value) {
    toast.info('Enter some text before copying.')
    return
  }
  try {
    await navigator.clipboard.writeText(field.value)
    toast.success('Copied to clipboard')
  } catch {
    toast.error('Clipboard access is unavailable.')
  }
}

function clear(event: MouseEvent) {
  const field = groupField(event)
  if (field) {
    field.value = ''
    field.focus()
  }
}

export default function InputGroupExample() {
  let country = $state('+1')
  function setCountry(value: typeof country) {
    country = value
  }

  return (
    <TooltipProvider delayDuration={0}>
      <Toaster>
        <ExampleWrapper class="min-w-0">
          <InputGroupBasic />
          <InputGroupWithAddons />
          <InputGroupWithButtons />
          <InputGroupWithTooltip country={country} setCountry={setCountry} />
          <InputGroupWithKbd />
          <InputGroupInCard />
          <InputGroupTextareaExamples />
        </ExampleWrapper>
      </Toaster>
    </TooltipProvider>
  )
}

function InputGroupBasic() {
  return (
    <Example title="Basic">
      <FieldGroup>
        <Field>
          <FieldLabel for="input-default-01">Default (No Input Group)</FieldLabel>
          <Input placeholder="Placeholder" id="input-default-01" />
        </Field>
        <Field>
          <FieldLabel for="input-group-02">Input Group</FieldLabel>
          <InputGroup>
            <InputGroupInput id="input-group-02" placeholder="Placeholder" />
          </InputGroup>
        </Field>
        <Field data-disabled="true">
          <FieldLabel for="input-disabled-03">Disabled</FieldLabel>
          <InputGroup>
            <InputGroupInput id="input-disabled-03" placeholder="This field is disabled" disabled />
          </InputGroup>
        </Field>
        <Field data-invalid="true">
          <FieldLabel for="input-invalid-04">Invalid</FieldLabel>
          <InputGroup>
            <InputGroupInput id="input-invalid-04" placeholder="This field is invalid" aria-invalid="true" />
          </InputGroup>
        </Field>
      </FieldGroup>
    </Example>
  )
}

function InputGroupWithAddons() {
  return (
    <Example title="With Addons">
      <FieldGroup>
        <Field>
          <FieldLabel for="input-icon-left-05">Addon (inline-start)</FieldLabel>
          <InputGroup>
            <InputGroupInput id="input-icon-left-05" />
            <InputGroupAddon>
              <Icon icon={SearchIcon} class="text-muted-foreground" />
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="input-icon-right-07">Addon (inline-end)</FieldLabel>
          <InputGroup>
            <InputGroupInput id="input-icon-right-07" />
            <InputGroupAddon align="inline-end">
              <Icon icon={EyeOffIcon} />
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="input-icon-both-09">Addon (inline-start and inline-end)</FieldLabel>
          <InputGroup>
            <InputGroupInput id="input-icon-both-09" />
            <InputGroupAddon>
              <Icon icon={MicIcon} class="text-muted-foreground" />
            </InputGroupAddon>
            <InputGroupAddon align="inline-end">
              <Icon icon={RadioIcon} class="animate-pulse text-red-500" />
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="input-addon-20">Addon (block-start)</FieldLabel>
          <InputGroup class="h-auto">
            <InputGroupInput id="input-addon-20" />
            <InputGroupAddon align="block-start">
              <InputGroupText>First Name</InputGroupText>
              <Icon icon={InfoIcon} class="ml-auto text-muted-foreground" />
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="input-addon-21">Addon (block-end)</FieldLabel>
          <InputGroup class="h-auto">
            <InputGroupInput id="input-addon-21" />
            <InputGroupAddon align="block-end">
              <InputGroupText>20/240 characters</InputGroupText>
              <Icon icon={InfoIcon} class="ml-auto text-muted-foreground" />
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="input-icon-both-10">Multiple Icons</FieldLabel>
          <InputGroup>
            <InputGroupInput id="input-icon-both-10" />
            <InputGroupAddon align="inline-end">
              <Icon icon={StarIcon} />
              <InputGroupButton size="icon-xs" aria-label="Copy input" onClick={copy}>
                <Icon icon={CopyIcon} />
              </InputGroupButton>
            </InputGroupAddon>
            <InputGroupAddon>
              <Icon icon={RadioIcon} class="animate-pulse text-red-500" />
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="input-description-10">Description</FieldLabel>
          <InputGroup>
            <InputGroupInput id="input-description-10" />
            <InputGroupAddon align="inline-end">
              <Icon icon={InfoIcon} />
            </InputGroupAddon>
          </InputGroup>
          <FieldDescription>This is a description of the input group.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel for="input-label-10">Label</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <FieldLabel for="input-label-10">Label</FieldLabel>
            </InputGroupAddon>
            <InputGroupInput id="input-label-10" />
          </InputGroup>
          <InputGroup>
            <InputGroupInput id="input-optional-12" aria-label="Optional" />
            <InputGroupAddon align="inline-end">
              <InputGroupText>(optional)</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </Field>
      </FieldGroup>
    </Example>
  )
}

function InputGroupWithButtons() {
  return (
    <Example title="With Buttons">
      <FieldGroup>
        <Field>
          <FieldLabel for="input-button-13">Button</FieldLabel>
          <InputGroup>
            <InputGroupInput id="input-button-13" />
            <InputGroupAddon>
              <InputGroupButton>Default</InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupInput id="input-button-14" aria-label="Text with outline action" />
            <InputGroupAddon>
              <InputGroupButton variant="outline">Outline</InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupInput id="input-button-15" aria-label="Text with secondary action" />
            <InputGroupAddon>
              <InputGroupButton variant="secondary">Secondary</InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupInput id="input-button-16" aria-label="Text with trailing action" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton variant="secondary">Button</InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupInput id="input-button-17" aria-label="Text to copy" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton size="icon-xs" aria-label="Copy text" onClick={copy}>
                <Icon icon={CopyIcon} />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupInput id="input-button-18" aria-label="Clearable text" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton variant="secondary" size="icon-xs" aria-label="Clear text" onClick={clear}>
                <Icon icon={TrashIcon} />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>
      </FieldGroup>
    </Example>
  )
}

function InputGroupWithTooltip({
  country,
  setCountry,
}: {
  country: string
  setCountry: (value: string) => void
}) {
  return (
    <Example title="With Tooltip, Dropdown, Popover">
      <FieldGroup>
        <Field>
          <FieldLabel for="input-tooltip-20">Tooltip</FieldLabel>
          <InputGroup>
            <InputGroupInput id="input-tooltip-20" />
            <InputGroupAddon align="inline-end">
              <Tooltip>
                <TooltipTrigger asChild>
                  <InputGroupButton class="rounded-full" size="icon-xs" aria-label="More information">
                    <Icon icon={InfoIcon} />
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
                    {country} <Icon icon={ChevronDownIcon} />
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
            <Popover>
              <PopoverTrigger asChild>
                <InputGroupAddon>
                  <InputGroupButton variant="secondary" size="icon-xs" aria-label="Connection security">
                    <Icon icon={InfoIcon} />
                  </InputGroupButton>
                </InputGroupAddon>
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
            <InputGroupAddon class="pl-1 text-muted-foreground">https://</InputGroupAddon>
            <InputGroupInput id="input-secure-19" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton size="icon-xs" aria-label="Add to favorites" onClick={() => toast('Added to favorites')}>
                <Icon icon={StarIcon} />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <FieldDescription>This is a description of the input group.</FieldDescription>
        </Field>
      </FieldGroup>
    </Example>
  )
}

function InputGroupWithKbd() {
  return (
    <Example title="With Kbd">
      <FieldGroup>
        <Field>
          <FieldLabel for="input-kbd-22">Input Group with Kbd</FieldLabel>
          <InputGroup>
            <InputGroupInput id="input-kbd-22" />
            <InputGroupAddon>
              <Kbd>⌘K</Kbd>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupInput id="input-kbd-23" aria-label="Command search" />
            <InputGroupAddon align="inline-end">
              <Kbd>⌘K</Kbd>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupInput id="input-search-apps-24" placeholder="Search for Apps..." />
            <InputGroupAddon align="inline-end">Ask AI</InputGroupAddon>
            <InputGroupAddon align="inline-end">
              <Kbd>Tab</Kbd>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupInput id="input-search-type-25" placeholder="Type to search..." />
            <InputGroupAddon align="inline-start">
              <Icon icon={SparklesIcon} />
            </InputGroupAddon>
            <InputGroupAddon align="inline-end">
              <KbdGroup>
                <Kbd>Ctrl</Kbd>
                <Kbd>C</Kbd>
              </KbdGroup>
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="input-username-26">Username</FieldLabel>
          <InputGroup>
            <InputGroupInput id="input-username-26" defaultValue="shadcn" />
            <InputGroupAddon align="inline-end">
              <div class="flex size-4 items-center justify-center rounded-full bg-green-500 dark:bg-green-800">
                <Icon icon={CheckIcon} class="size-3 text-white" />
              </div>
            </InputGroupAddon>
          </InputGroup>
          <FieldDescription class="text-green-700">This username is available.</FieldDescription>
        </Field>
        <InputGroup>
          <InputGroupInput id="input-search-docs-27" placeholder="Search documentation..." />
          <InputGroupAddon>
            <Icon icon={SearchIcon} />
          </InputGroupAddon>
          <InputGroupAddon align="inline-end">12 results</InputGroupAddon>
        </InputGroup>
        <InputGroup data-disabled="true">
          <InputGroupInput id="input-search-disabled-28" placeholder="Search documentation..." disabled />
          <InputGroupAddon>
            <Icon icon={SearchIcon} />
          </InputGroupAddon>
          <InputGroupAddon align="inline-end">Disabled</InputGroupAddon>
        </InputGroup>
        <FieldGroup class="grid grid-cols-2 gap-4">
          <Field>
            <FieldLabel for="input-group-11">First Name</FieldLabel>
            <InputGroup>
              <InputGroupInput id="input-group-11" placeholder="First Name" />
              <InputGroupAddon align="inline-end">
                <Icon icon={InfoIcon} />
              </InputGroupAddon>
            </InputGroup>
          </Field>
          <Field>
            <FieldLabel for="input-group-12">Last Name</FieldLabel>
            <InputGroup>
              <InputGroupInput id="input-group-12" placeholder="Last Name" />
              <InputGroupAddon align="inline-end">
                <Icon icon={InfoIcon} />
              </InputGroupAddon>
            </InputGroup>
          </Field>
        </FieldGroup>
        <Field data-disabled="true">
          <FieldLabel for="input-group-29">Loading (&quot;data-disabled=&quot;true&quot;)</FieldLabel>
          <InputGroup>
            <InputGroupInput id="input-group-29" disabled defaultValue="shadcn" />
            <InputGroupAddon align="inline-end">
              <Spinner />
            </InputGroupAddon>
          </InputGroup>
          <FieldDescription>This is a description of the input group.</FieldDescription>
        </Field>
      </FieldGroup>
    </Example>
  )
}

function InputGroupInCard() {
  return (
    <Example title="In Card">
      <Card class="w-full">
        <CardHeader>
          <CardTitle>Card with Input Group</CardTitle>
          <CardDescription>This is a card with an input group.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel for="email-input">Email Address</FieldLabel>
              <InputGroup>
                <InputGroupInput id="email-input" type="email" placeholder="you@example.com" />
                <InputGroupAddon align="inline-end">
                  <Icon icon={MailIcon} />
                </InputGroupAddon>
              </InputGroup>
            </Field>
            <Field>
              <FieldLabel for="website-input">Website URL</FieldLabel>
              <InputGroup>
                <InputGroupAddon>
                  <InputGroupText>https://</InputGroupText>
                </InputGroupAddon>
                <InputGroupInput id="website-input" placeholder="example.com" />
                <InputGroupAddon align="inline-end">
                  <Icon icon={ExternalLinkIcon} />
                </InputGroupAddon>
              </InputGroup>
            </Field>
            <Field>
              <FieldLabel for="feedback-textarea">Feedback & Comments</FieldLabel>
              <InputGroup>
                <InputGroupTextarea
                  id="feedback-textarea"
                  placeholder="Share your thoughts..."
                  class="min-h-[100px]"
                />
                <InputGroupAddon align="block-end">
                  <InputGroupText>0/500 characters</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter class="justify-end gap-2">
          <Button variant="outline">Cancel</Button>
          <Button>Submit</Button>
        </CardFooter>
      </Card>
    </Example>
  )
}

function InputGroupTextareaExamples() {
  let draft = $state('')
  function send() {
    if (!draft.trim()) return
    toast('Message added to the demo')
    draft = ''
  }

  return (
    <Example title="Textarea">
      <FieldGroup>
        <Field>
          <FieldLabel for="textarea-header-footer-12">Default Textarea (No Input Group)</FieldLabel>
          <Textarea id="textarea-header-footer-12" placeholder="Enter your text here..." />
        </Field>
        <Field>
          <FieldLabel for="textarea-header-footer-13">Input Group</FieldLabel>
          <InputGroup>
            <InputGroupTextarea id="textarea-header-footer-13" placeholder="Enter your text here..." />
          </InputGroup>
          <FieldDescription>This is a description of the input group.</FieldDescription>
        </Field>
        <Field data-invalid="true">
          <FieldLabel for="textarea-header-footer-14">Invalid</FieldLabel>
          <InputGroup>
            <InputGroupTextarea
              id="textarea-header-footer-14"
              placeholder="Enter your text here..."
              aria-invalid="true"
            />
          </InputGroup>
          <FieldDescription>This is a description of the input group.</FieldDescription>
        </Field>
        <Field data-disabled="true">
          <FieldLabel for="textarea-header-footer-15">Disabled</FieldLabel>
          <InputGroup>
            <InputGroupTextarea
              id="textarea-header-footer-15"
              placeholder="Enter your text here..."
              disabled
            />
          </InputGroup>
          <FieldDescription>This is a description of the input group.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel for="prompt-31">Addon (block-start)</FieldLabel>
          <InputGroup>
            <InputGroupTextarea id="prompt-31" />
            <InputGroupAddon align="block-start">
              <InputGroupText>Ask, Search or Chat...</InputGroupText>
              <Icon icon={InfoIcon} class="ml-auto text-muted-foreground" />
            </InputGroupAddon>
          </InputGroup>
          <FieldDescription>This is a description of the input group.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel for="textarea-header-footer-30">Addon (block-end)</FieldLabel>
          <InputGroup>
            <InputGroupTextarea value={draft} onInput={(event) => { draft = event.currentTarget.value }} maxLength={280} id="textarea-header-footer-30" placeholder="Enter your text here..." />
            <InputGroupAddon align="block-end">
              <InputGroupText>{draft.length}/280 characters</InputGroupText>
              <InputGroupButton variant="default" size="icon-xs" onClick={send} disabled={!draft.trim()} class="ml-auto rounded-full">
                <Icon icon={ArrowUpIcon} />
                <span class="sr-only">Send</span>
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="textarea-comment-31">Addon (Buttons)</FieldLabel>
          <InputGroup>
            <InputGroupTextarea
              id="textarea-comment-31"
              placeholder="Share your thoughts..."
              class="min-h-[120px]"
            />
            <InputGroupAddon align="block-end" class="flex-wrap">
              <InputGroupButton variant="ghost" class="ml-auto" size="sm">
                Cancel
              </InputGroupButton>
              <InputGroupButton variant="default" size="sm">
                Post Comment
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="textarea-code-32">Code Editor</FieldLabel>
          <InputGroup>
            <InputGroupTextarea
              id="textarea-code-32"
              placeholder="console.log('Hello, world!');"
              class="min-h-[300px] py-3"
            />
            <InputGroupAddon align="block-start" class="border-b">
              <InputGroupText class="font-mono font-medium">
                <Icon icon={CodeIcon} />
                script.js
              </InputGroupText>
              <InputGroupButton size="icon-xs" class="ml-auto" aria-label="Reset editor" onClick={clear}>
                <Icon icon={RefreshCwIcon} />
              </InputGroupButton>
              <InputGroupButton size="icon-xs" variant="ghost" aria-label="Copy code" onClick={copy}>
                <Icon icon={CopyIcon} />
              </InputGroupButton>
            </InputGroupAddon>
            <InputGroupAddon align="block-end" class="border-t">
              <InputGroupText>Line 1, Column 1</InputGroupText>
              <InputGroupText class="ml-auto">JavaScript</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </Field>
      </FieldGroup>
    </Example>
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
