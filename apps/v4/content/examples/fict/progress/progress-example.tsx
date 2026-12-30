import { $state } from 'fict'
import { File as FileIcon } from 'lucide'
import { Icon } from '@/components/ui/icon'
import { Example, ExampleWrapper } from '@/components/ui/example'
import { Field, FieldTitle } from '@/components/ui/field'
import { Item, ItemActions, ItemContent, ItemGroup, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Progress } from '@/components/ui/progress'
import { Slider } from '@/components/ui/slider'

export default function ProgressExample() {
  return (
    <ExampleWrapper>
      <ProgressValues />
      <ProgressWithLabel />
      <ProgressControlled />
      <FileUploadList />
    </ExampleWrapper>
  )
}

function ProgressValues() {
  return (
    <Example title="Progress Bar">
      <div class="flex w-full flex-col gap-4">
        <Progress aria-label="Loading progress" value={0} />
        <Progress aria-label="Loading progress" value={25} class="w-full" />
        <Progress aria-label="Loading progress" value={50} />
        <Progress aria-label="Loading progress" value={75} />
        <Progress aria-label="Loading progress" value={100} />
      </div>
    </Example>
  )
}

function ProgressWithLabel() {
  return (
    <Example title="With Label">
      <Field>
        <FieldTitle>
          <span id="progress-upload-label">Upload progress</span>
          <span class="ml-auto">66%</span>
        </FieldTitle>
        <Progress value={66} class="w-full" id="progress-upload" aria-labelledby="progress-upload-label" />
      </Field>
    </Example>
  )
}

function ProgressControlled() {
  let value = $state([50])
  function setValue(next: typeof value) {
    value = next
  }

  return (
    <Example title="Controlled">
      <div class="flex w-full flex-col gap-4">
        <Progress aria-label="Current progress" value={value[0]} class="w-full" />
        <Slider aria-label="Adjust progress" value={value} onValueChange={setValue} min={0} max={100} step={1} />
      </div>
    </Example>
  )
}

function FileUploadList() {
  const files = [
    {
      id: '1',
      name: 'document.pdf',
      progress: 45,
      timeRemaining: '2m 30s',
    },
    {
      id: '2',
      name: 'presentation.pptx',
      progress: 78,
      timeRemaining: '45s',
    },
    {
      id: '3',
      name: 'spreadsheet.xlsx',
      progress: 12,
      timeRemaining: '5m 12s',
    },
    {
      id: '4',
      name: 'image.jpg',
      progress: 100,
      timeRemaining: 'Complete',
    },
  ]

  return (
    <Example title="File Upload List">
      <ItemGroup>
        {files.map((file) => (
          <Item key={file.id} size="xs" class="px-0">
            <ItemMedia variant="icon">
              <Icon icon={FileIcon} class="size-5" />
            </ItemMedia>
            <ItemContent class="inline-block truncate">
              <ItemTitle class="inline">{file.name}</ItemTitle>
            </ItemContent>
            <ItemContent>
              <Progress aria-label={file.name} value={file.progress} class="w-32" />
            </ItemContent>
            <ItemActions class="w-16 justify-end">
              <span class="text-sm text-muted-foreground">{file.timeRemaining}</span>
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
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
