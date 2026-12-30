import { $state } from 'fict'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Toaster, toast } from '@/components/ui/sonner'
import { ExampleCopyIcon, TrashIcon } from '@/lib/example-icons'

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

function clear(event: MouseEvent) {
  const field = groupField(event)
  if (field) {
    field.value = ''
    field.focus()
  }
}

export default function InputGroupWithButtons() {
  let visible = $state(false)
  return (
    <Toaster>
      <FieldGroup class="w-full max-w-sm">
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
                <ExampleCopyIcon />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupInput id="input-button-18" aria-label="Clearable text" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton variant="secondary" size="icon-xs" aria-label="Clear text" onClick={clear}>
                <TrashIcon />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <InputGroup class="max-w-sm">
          <InputGroupInput
            type={visible ? 'text' : 'password'}
            aria-label="Password"
            placeholder="Your password"
            autoComplete="current-password"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              aria-pressed={visible}
              onClick={() => {
                visible = !visible
              }}
            >
              {visible ? 'Hide' : 'Show'}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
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
