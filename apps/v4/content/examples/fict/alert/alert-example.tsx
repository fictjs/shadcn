import { CircleAlert as CircleAlertIcon, Folder as FolderIcon } from 'lucide'
import { Icon } from '@/components/ui/icon'
import { Example, ExampleWrapper } from '@/components/ui/example'
import { Alert, AlertAction, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export default function AlertExample() {
  return (
    <ExampleWrapper class="lg:grid-cols-1">
      <AlertExample1 />
      <AlertExample2 />
      <AlertExample3 />
      <AlertExample4 />
      <AlertExample5 />
    </ExampleWrapper>
  )
}

function AlertExample1() {
  return (
    <Example title="Basic" class="style-sera:bg-transparent">
      <div class="mx-auto flex w-full max-w-lg flex-col gap-4">
        <Alert>
          <AlertTitle>Success! Your changes have been saved.</AlertTitle>
        </Alert>
        <Alert>
          <AlertTitle>Success! Your changes have been saved.</AlertTitle>
          <AlertDescription>This is an alert with title and description.</AlertDescription>
        </Alert>
        <Alert>
          <AlertDescription>This one has a description only. No title. No icon.</AlertDescription>
        </Alert>
      </div>
    </Example>
  )
}

function AlertExample2() {
  return (
    <Example title="With Icons" class="style-sera:bg-transparent">
      <div class="mx-auto flex w-full max-w-lg flex-col gap-4">
        <Alert>
          <Icon icon={CircleAlertIcon} />
          <AlertTitle>
            Let&apos;s try one with icon, title and a <a href="#">link</a>.
          </AlertTitle>
        </Alert>
        <Alert>
          <Icon icon={CircleAlertIcon} />
          <AlertDescription>
            This one has an icon and a description only. No title. <a href="#">But it has a link</a> and a{' '}
            <a href="#">second link</a>.
          </AlertDescription>
        </Alert>

        <Alert>
          <Icon icon={CircleAlertIcon} />
          <AlertTitle>Success! Your changes have been saved</AlertTitle>
          <AlertDescription>This is an alert with icon, title and description.</AlertDescription>
        </Alert>
        <Alert>
          <Icon icon={CircleAlertIcon} />
          <AlertTitle>
            This is a very long alert title that demonstrates how the component handles extended text content
            and potentially wraps across multiple lines
          </AlertTitle>
        </Alert>
        <Alert>
          <Icon icon={CircleAlertIcon} />
          <AlertDescription>
            This is a very long alert description that demonstrates how the component handles extended text
            content and potentially wraps across multiple lines
          </AlertDescription>
        </Alert>
        <Alert>
          <Icon icon={CircleAlertIcon} />
          <AlertTitle>
            This is an extremely long alert title that spans multiple lines to demonstrate how the component
            handles very lengthy headings while maintaining readability and proper text wrapping behavior
          </AlertTitle>
          <AlertDescription>
            This is an equally long description that contains detailed information about the alert. It shows
            how the component can accommodate extensive content while preserving proper spacing, alignment,
            and readability across different screen sizes and viewport widths. This helps ensure the user
            experience remains consistent regardless of the content length.
          </AlertDescription>
        </Alert>
      </div>
    </Example>
  )
}

function AlertExample3() {
  return (
    <Example title="Destructive" class="style-sera:bg-transparent">
      <div class="mx-auto flex w-full max-w-lg flex-col gap-4">
        <Alert variant="destructive">
          <Icon icon={CircleAlertIcon} />
          <AlertTitle>Something went wrong!</AlertTitle>
          <AlertDescription>Your session has expired. Please log in again.</AlertDescription>
        </Alert>
        <Alert variant="destructive">
          <Icon icon={CircleAlertIcon} />
          <AlertTitle>Unable to process your payment.</AlertTitle>
          <AlertDescription>
            <p>
              Please verify your <a href="#">billing information</a> and try again.
            </p>
            <ul class="list-inside list-disc">
              <li>Check your card details</li>
              <li>Ensure sufficient funds</li>
              <li>Verify billing address</li>
            </ul>
          </AlertDescription>
        </Alert>
      </div>
    </Example>
  )
}

function AlertExample4() {
  return (
    <Example title="With Actions" class="style-sera:bg-transparent">
      <div class="mx-auto flex w-full max-w-lg flex-col gap-4">
        <Alert>
          <Icon icon={CircleAlertIcon} />
          <AlertTitle>The selected emails have been marked as spam.</AlertTitle>
          <AlertAction>
            <Button size="xs">Undo</Button>
          </AlertAction>
        </Alert>
        <Alert>
          <Icon icon={CircleAlertIcon} />
          <AlertTitle>The selected emails have been marked as spam.</AlertTitle>
          <AlertDescription>
            This is a very long alert title that demonstrates how the component handles extended text content.
          </AlertDescription>
          <AlertAction>
            <Badge variant="secondary">Badge</Badge>
          </AlertAction>
        </Alert>
      </div>
    </Example>
  )
}

function AlertExample5() {
  return (
    <Example title="Inside Card" class="style-sera:bg-transparent">
      <Card class="mx-auto w-full max-w-lg">
        <CardHeader>
          <CardTitle>Create project</CardTitle>
          <CardDescription>Fill in the form below to create a new project.</CardDescription>
        </CardHeader>
        <CardContent class="flex flex-col gap-4 style-sera:gap-8">
          <Alert>
            <Icon icon={CircleAlertIcon} />
            <AlertTitle>You have reached the limit of 3 free projects.</AlertTitle>
            <AlertDescription>Upgrade to Pro to create unlimited projects.</AlertDescription>
          </Alert>
          <FieldGroup>
            <Field>
              <FieldLabel for="project-name">Name</FieldLabel>
              <Input id="project-name" placeholder="My project" />
            </Field>
            <Field>
              <FieldLabel for="project-framework">Framework</FieldLabel>
              <Select>
                <SelectTrigger id="project-framework">
                  <SelectValue placeholder="Select a framework" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="next">Next.js</SelectItem>
                    <SelectItem value="remix">Remix</SelectItem>
                    <SelectItem value="astro">Astro</SelectItem>
                    <SelectItem value="nuxt">Nuxt</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </FieldGroup>
          <Item variant="outline">
            <ItemMedia variant="image" class="border">
              <Icon icon={FolderIcon} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Project Alpha</ItemTitle>
              <ItemDescription>Created 2 days ago</ItemDescription>
            </ItemContent>
          </Item>
        </CardContent>
        <CardFooter>
          <Button class="w-full">Create project</Button>
        </CardFooter>
      </Card>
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
