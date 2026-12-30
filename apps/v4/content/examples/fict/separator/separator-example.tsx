import { Example, ExampleWrapper } from '@/components/ui/example'
import { Separator } from '@/components/ui/separator'

export default function SeparatorExample() {
  return (
    <ExampleWrapper>
      <SeparatorHorizontal />
      <SeparatorVertical />
      <SeparatorVerticalMenu />
      <SeparatorInList />
    </ExampleWrapper>
  )
}

function SeparatorHorizontal() {
  return (
    <Example title="Horizontal">
      <div class="flex flex-col gap-4 text-sm style-lyra:text-xs/relaxed">
        <div class="flex flex-col gap-1">
          <div class="leading-none font-medium">shadcn/ui</div>
          <div class="text-muted-foreground">The Foundation for your Design System</div>
        </div>
        <Separator />
        <div>A set of beautifully designed components that you can customize, extend, and build on.</div>
      </div>
    </Example>
  )
}

function SeparatorVertical() {
  return (
    <Example title="Vertical">
      <div class="flex h-5 items-center gap-4 text-sm style-lyra:text-xs/relaxed">
        <div>Blog</div>
        <Separator orientation="vertical" />
        <div>Docs</div>
        <Separator orientation="vertical" />
        <div>Source</div>
      </div>
    </Example>
  )
}

function SeparatorVerticalMenu() {
  return (
    <Example title="Vertical Menu">
      <div class="flex items-center gap-2 text-sm md:gap-4 style-lyra:text-xs/relaxed">
        <div class="flex flex-col gap-1">
          <span class="font-medium">Settings</span>
          <span class="text-xs text-muted-foreground">Manage preferences</span>
        </div>
        <Separator orientation="vertical" />
        <div class="flex flex-col gap-1">
          <span class="font-medium">Account</span>
          <span class="text-xs text-muted-foreground">Profile & security</span>
        </div>
        <Separator orientation="vertical" />
        <div class="flex flex-col gap-1">
          <span class="font-medium">Help</span>
          <span class="text-xs text-muted-foreground">Support & docs</span>
        </div>
      </div>
    </Example>
  )
}

function SeparatorInList() {
  return (
    <Example title="In List">
      <div class="flex flex-col gap-2 text-sm style-lyra:text-xs/relaxed">
        <dl class="flex items-center justify-between">
          <dt>Item 1</dt>
          <dd class="text-muted-foreground">Value 1</dd>
        </dl>
        <Separator />
        <dl class="flex items-center justify-between">
          <dt>Item 2</dt>
          <dd class="text-muted-foreground">Value 2</dd>
        </dl>
        <Separator />
        <dl class="flex items-center justify-between">
          <dt>Item 3</dt>
          <dd class="text-muted-foreground">Value 3</dd>
        </dl>
      </div>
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
