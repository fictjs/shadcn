import { $state } from 'fict'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from '@/components/ui/input-group'
import { Toaster, toast } from '@/components/ui/sonner'
import {
  ExampleCopyIcon,
  EyeOffIcon,
  MicIcon,
  RadioIcon,
  RegistryInfoIcon,
  SearchIcon,
  StarIcon,
} from '@/lib/example-icons'

function groupField(event: MouseEvent) {
  return (event.currentTarget as HTMLElement)
    .closest('[data-slot=input-group]')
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

export default function InputGroupWithAddons() {
  let description = $state('')
  return (
    <Toaster>
      <FieldGroup class="w-full max-w-sm">
        <Field>
          <FieldLabel for="input-icon-left-05">Addon (inline-start)</FieldLabel>
          <InputGroup>
            <InputGroupInput id="input-icon-left-05" />
            <InputGroupAddon>
              <SearchIcon class="text-muted-foreground" />
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="input-icon-right-07">Addon (inline-end)</FieldLabel>
          <InputGroup>
            <InputGroupInput id="input-icon-right-07" />
            <InputGroupAddon align="inline-end">
              <EyeOffIcon />
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="input-icon-both-09">Addon (inline-start and inline-end)</FieldLabel>
          <InputGroup>
            <InputGroupInput id="input-icon-both-09" />
            <InputGroupAddon>
              <MicIcon class="text-muted-foreground" />
            </InputGroupAddon>
            <InputGroupAddon align="inline-end">
              <RadioIcon class="animate-pulse text-red-500" />
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="input-addon-20">Addon (block-start)</FieldLabel>
          <InputGroup class="h-auto">
            <InputGroupInput id="input-addon-20" />
            <InputGroupAddon align="block-start">
              <InputGroupText>First Name</InputGroupText>
              <RegistryInfoIcon class="ms-auto text-muted-foreground" />
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="input-addon-21">Addon (block-end)</FieldLabel>
          <InputGroup class="h-auto">
            <InputGroupInput
              id="input-addon-21"
              maxLength={240}
              value={description}
              onInput={event => {
                description = event.currentTarget.value
              }}
            />
            <InputGroupAddon align="block-end">
              <InputGroupText>{description.length}/240 characters</InputGroupText>
              <RegistryInfoIcon class="ms-auto text-muted-foreground" />
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="input-icon-both-10">Multiple Icons</FieldLabel>
          <InputGroup>
            <InputGroupInput id="input-icon-both-10" />
            <InputGroupAddon align="inline-end">
              <StarIcon />
              <InputGroupButton size="icon-xs" aria-label="Copy input" onClick={copy}>
                <ExampleCopyIcon />
              </InputGroupButton>
            </InputGroupAddon>
            <InputGroupAddon>
              <RadioIcon class="animate-pulse text-red-500" />
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel for="input-description-10">Description</FieldLabel>
          <InputGroup>
            <InputGroupInput id="input-description-10" />
            <InputGroupAddon align="inline-end">
              <RegistryInfoIcon />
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
        <div class="grid w-full max-w-sm gap-3">
          <InputGroup>
            <InputGroupAddon>https://</InputGroupAddon>
            <InputGroupInput aria-label="Subdomain" placeholder="project" />
            <InputGroupAddon align="inline-end">.example.com</InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupAddon>$</InputGroupAddon>
            <InputGroupInput aria-label="Amount" type="number" min="0" step="0.01" placeholder="0.00" />
            <InputGroupAddon align="inline-end">USD</InputGroupAddon>
          </InputGroup>
        </div>
      </FieldGroup>
    </Toaster>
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
