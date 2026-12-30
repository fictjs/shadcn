import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from '@/components/ui/input-group'
import { ExampleMailIcon, ExternalLinkIcon } from '@/lib/example-icons'

export default function InputGroupInCard() {
  let email = $state('')
  let site = $state('')
  let message = $state('')
  let saved = $state(false)
  function reset() {
    email = ''
    site = ''
    message = ''
    saved = false
  }
  return (
    <form
      class="w-full max-w-sm"
      onSubmit={event => {
        event.preventDefault()
        saved = true
      }}
      onInput={() => {
        saved = false
      }}
      onReset={reset}
    >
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
                <InputGroupInput
                  id="email-input"
                  type="email"
                  required
                  value={email}
                  onInput={event => {
                    email = event.currentTarget.value
                  }}
                  placeholder="you@example.com"
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton asChild variant="secondary" size="icon-xs">
                    <a
                      href={'mailto:' + encodeURIComponent(email) + '?subject=Workspace%20invitation'}
                      aria-label="Compose"
                    >
                      <ExampleMailIcon />
                    </a>
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </Field>
            <Field>
              <FieldLabel for="website-input">Website URL</FieldLabel>
              <InputGroup>
                <InputGroupAddon>
                  <InputGroupText>https://</InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                  id="website-input"
                  value={site}
                  onInput={event => {
                    site = event.currentTarget.value
                  }}
                  placeholder="example.com"
                />
                <InputGroupAddon align="inline-end">
                  <ExternalLinkIcon />
                </InputGroupAddon>
              </InputGroup>
            </Field>
            <Field>
              <FieldLabel for="feedback-textarea">Feedback & Comments</FieldLabel>
              <InputGroup>
                <InputGroupTextarea
                  id="feedback-textarea"
                  value={message}
                  maxLength={500}
                  onInput={event => {
                    message = event.currentTarget.value
                  }}
                  placeholder="Share your thoughts..."
                  class="min-h-[100px]"
                />
                <InputGroupAddon align="block-end">
                  <InputGroupText>{message.length}/500 characters</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter class="justify-end gap-2">
          <output class="me-auto text-sm">{saved ? 'Submitted locally' : ''}</output>
          <Button type="reset" variant="outline">
            Cancel
          </Button>
          <Button type="submit">Submit</Button>
        </CardFooter>
      </Card>
    </form>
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
