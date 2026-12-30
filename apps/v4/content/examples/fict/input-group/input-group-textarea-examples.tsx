import { useClipboard } from '@fictjs/hooks'
import { $state } from 'fict'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from '@/components/ui/input-group'
import { Toaster, toast } from '@/components/ui/sonner'
import { Textarea } from '@/components/ui/textarea'
import {
  ArrowUpIcon,
  ExampleCodeIcon,
  ExampleCopyIcon,
  ExampleRefreshCwIcon,
  RegistryInfoIcon,
} from '@/lib/example-icons'

export default function InputGroupTextareaExamples() {
  let draft = $state('')
  function send() {
    if (!draft.trim()) return
    toast('Message added to the demo')
    draft = ''
  }
  let comment = $state('')
  let note = $state('')
  function post() {
    if (!comment.trim()) return
    toast('Comment posted locally')
    comment = ''
  }

  const clipboard = useClipboard({ copiedDuring: 2000 })
  let code = $state('')
  let failed = $state(false)
  let position = $state('Line 1, Column 1')

  function updatePosition(field: HTMLTextAreaElement) {
    const lines = field.value.slice(0, field.selectionStart).split('\n')
    position = 'Line ' + lines.length + ', Column ' + ((lines.at(-1)?.length ?? 0) + 1)
  }
  function reset(event: MouseEvent) {
    code = ''
    failed = false
    position = 'Line 1, Column 1'
    const group = (event.currentTarget as HTMLElement).closest('[data-slot=input-group]')
    group?.querySelector('textarea')?.focus()
  }
  async function copy() {
    failed = !(await clipboard.copy(code))
  }

  return (
    <Toaster>
      <FieldGroup class="w-full max-w-sm">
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
            <InputGroupTextarea id="textarea-header-footer-15" placeholder="Enter your text here..." disabled />
          </InputGroup>
          <FieldDescription>This is a description of the input group.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel for="prompt-31">Addon (block-start)</FieldLabel>
          <InputGroup>
            <InputGroupTextarea id="prompt-31" />
            <InputGroupAddon align="block-start">
              <InputGroupText>Ask, Search or Chat...</InputGroupText>
              <RegistryInfoIcon class="ms-auto text-muted-foreground" />
            </InputGroupAddon>
          </InputGroup>
          <FieldDescription>This is a description of the input group.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel for="textarea-header-footer-30">Addon (block-end)</FieldLabel>
          <InputGroup>
            <InputGroupTextarea
              value={draft}
              onInput={event => {
                draft = event.currentTarget.value
              }}
              maxLength={280}
              id="textarea-header-footer-30"
              placeholder="Enter your text here..."
            />
            <InputGroupAddon align="block-end">
              <InputGroupText>{draft.length}/280 characters</InputGroupText>
              <InputGroupButton
                variant="default"
                size="icon-xs"
                onClick={send}
                disabled={!draft.trim()}
                class="ms-auto rounded-full"
              >
                <ArrowUpIcon />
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
              value={comment}
              onInput={event => {
                comment = event.currentTarget.value
              }}
              placeholder="Share your thoughts..."
              class="min-h-[120px]"
            />
            <InputGroupAddon align="block-end" class="flex-wrap">
              <InputGroupButton
                variant="ghost"
                class="ms-auto"
                size="sm"
                onClick={() => {
                  comment = ''
                }}
              >
                Cancel
              </InputGroupButton>
              <InputGroupButton variant="default" size="sm" onClick={post} disabled={!comment.trim()}>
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
              value={code}
              onInput={event => {
                code = event.currentTarget.value
                updatePosition(event.currentTarget)
              }}
              onKeyUp={event => updatePosition(event.currentTarget)}
              onClick={event => updatePosition(event.currentTarget)}
              placeholder="console.log('Hello, world!');"
              class="min-h-[300px] py-3"
            />
            <InputGroupAddon align="block-start" class="border-b">
              <InputGroupText class="font-mono font-medium">
                <ExampleCodeIcon />
                script.js
              </InputGroupText>
              <InputGroupButton size="icon-xs" class="ms-auto" aria-label="Reset editor" onClick={reset}>
                <ExampleRefreshCwIcon />
              </InputGroupButton>
              <InputGroupButton size="icon-xs" variant="ghost" aria-label="Copy code" onClick={copy} disabled={!code}>
                <ExampleCopyIcon />
              </InputGroupButton>
            </InputGroupAddon>
            <InputGroupAddon align="block-end" class="border-t">
              <InputGroupText>{position}</InputGroupText>
              <InputGroupText class="ms-auto">JavaScript</InputGroupText>
              <span role="status" class="sr-only">
                {failed ? 'Copy failed' : clipboard.copied() && code === clipboard.text() ? 'Copied' : ''}
              </span>
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <InputGroup>
          <InputGroupAddon align="block-start">
            <InputGroupText>Release notes</InputGroupText>
          </InputGroupAddon>
          <InputGroupTextarea
            aria-label="Release notes"
            placeholder="What changed?"
            maxLength={200}
            value={note}
            onInput={event => {
              note = event.currentTarget.value
            }}
          />
          <InputGroupAddon align="block-end">
            <InputGroupText aria-live="polite">{200 - note.length} remaining</InputGroupText>
            <InputGroupButton
              class="ms-auto"
              onClick={() => {
                note = ''
              }}
            >
              Clear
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
