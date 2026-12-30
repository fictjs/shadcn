import { ArrowLeftCircle as ArrowLeftCircleIcon, ArrowRight as ArrowRightIcon } from 'lucide'
import { Icon } from '@/components/ui/icon'
import { Example, ExampleWrapper } from '@/components/ui/example'
import { Button } from '@/components/ui/button'

export default function ButtonExample() {
  return (
    <ExampleWrapper class="lg:grid-cols-1 2xl:grid-cols-1">
      <ButtonVariantsAndSizes />
      <ButtonIconRight />
      <ButtonIconLeft />
      <ButtonIconOnly />
      <ButtonInvalidStates />
      <ButtonExamples />
    </ExampleWrapper>
  )
}

function ButtonVariantsAndSizes() {
  return (
    <Example title="Variants & Sizes">
      <div class="flex flex-wrap items-center gap-2">
        <Button size="xs">Default</Button>
        <Button size="xs" variant="secondary">
          Secondary
        </Button>
        <Button size="xs" variant="outline">
          Outline
        </Button>
        <Button size="xs" variant="ghost">
          Ghost
        </Button>
        <Button size="xs" variant="destructive">
          Destructive
        </Button>
        <Button size="xs" variant="link">
          Link
        </Button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Button size="sm">Default</Button>
        <Button size="sm" variant="secondary">
          Secondary
        </Button>
        <Button size="sm" variant="outline">
          Outline
        </Button>
        <Button size="sm" variant="ghost">
          Ghost
        </Button>
        <Button size="sm" variant="destructive">
          Destructive
        </Button>
        <Button size="sm" variant="link">
          Link
        </Button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Button>Default</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="link">Link</Button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Button size="lg">Default</Button>
        <Button size="lg" variant="secondary">
          Secondary
        </Button>
        <Button size="lg" variant="outline">
          Outline
        </Button>
        <Button size="lg" variant="ghost">
          Ghost
        </Button>
        <Button size="lg" variant="destructive">
          Destructive
        </Button>
        <Button size="lg" variant="link">
          Link
        </Button>
      </div>
    </Example>
  )
}

function ButtonIconRight() {
  return (
    <Example title="Icon Right">
      <div class="flex flex-wrap items-center gap-2">
        <Button size="xs">
          Default <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button size="xs" variant="secondary">
          Secondary <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button size="xs" variant="outline">
          Outline <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button size="xs" variant="ghost">
          Ghost <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button size="xs" variant="destructive">
          Destructive <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button size="xs" variant="link">
          Link <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Button size="sm">
          Default
          <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button size="sm" variant="secondary">
          Secondary <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button size="sm" variant="outline">
          Outline <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button size="sm" variant="ghost">
          Ghost <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button size="sm" variant="destructive">
          Destructive <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button size="sm" variant="link">
          Link <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Button>
          Default <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button variant="secondary">
          Secondary <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button variant="outline">
          Outline <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button variant="ghost">
          Ghost <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button variant="destructive">
          Destructive <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button variant="link">
          Link <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Button size="lg">
          Default <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button size="lg" variant="secondary">
          Secondary <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button size="lg" variant="outline">
          Outline <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button size="lg" variant="ghost">
          Ghost <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button size="lg" variant="destructive">
          Destructive <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
        <Button size="lg" variant="link">
          Link <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Button>
      </div>
    </Example>
  )
}

function ButtonIconLeft() {
  return (
    <Example title="Icon Left">
      <div class="flex flex-wrap items-center gap-2">
        <Button size="xs">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Default
        </Button>
        <Button size="xs" variant="secondary">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Secondary
        </Button>
        <Button size="xs" variant="outline">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Outline
        </Button>
        <Button size="xs" variant="ghost">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Ghost
        </Button>
        <Button size="xs" variant="destructive">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Destructive
        </Button>
        <Button size="xs" variant="link">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Link
        </Button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Button size="sm">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Default
        </Button>
        <Button size="sm" variant="secondary">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Secondary
        </Button>
        <Button size="sm" variant="outline">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Outline
        </Button>
        <Button size="sm" variant="ghost">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Ghost
        </Button>
        <Button size="sm" variant="destructive">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Destructive
        </Button>
        <Button size="sm" variant="link">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Link
        </Button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Button>
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Default
        </Button>
        <Button variant="secondary">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Secondary
        </Button>
        <Button variant="outline">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Outline
        </Button>
        <Button variant="ghost">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Ghost
        </Button>
        <Button variant="destructive">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Destructive
        </Button>
        <Button variant="link">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Link
        </Button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Button size="lg">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Default
        </Button>
        <Button size="lg" variant="secondary">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Secondary
        </Button>
        <Button size="lg" variant="outline">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Outline
        </Button>
        <Button size="lg" variant="ghost">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Ghost
        </Button>
        <Button size="lg" variant="destructive">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Destructive
        </Button>
        <Button size="lg" variant="link">
          <Icon icon={ArrowLeftCircleIcon} data-icon="inline-start" /> Link
        </Button>
      </div>
    </Example>
  )
}

function ButtonIconOnly() {
  return (
    <Example title="Icon Only">
      <div class="flex flex-wrap items-center gap-2">
        <Button size="icon-xs" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon-xs" variant="secondary" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon-xs" variant="outline" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon-xs" variant="ghost" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon-xs" variant="destructive" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon-xs" variant="link" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Button size="icon-sm" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon-sm" variant="secondary" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon-sm" variant="outline" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon-sm" variant="ghost" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon-sm" variant="destructive" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon-sm" variant="link" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Button size="icon" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon" variant="secondary" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon" variant="outline" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon" variant="ghost" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon" variant="destructive" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon" variant="link" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Button size="icon-lg" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon-lg" variant="secondary" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon-lg" variant="outline" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon-lg" variant="ghost" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon-lg" variant="destructive" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
        <Button size="icon-lg" variant="link" aria-label="Next">
          <Icon icon={ArrowRightIcon} />
        </Button>
      </div>
    </Example>
  )
}

function ButtonExamples() {
  return (
    <Example title="Examples">
      <div class="flex flex-wrap items-center gap-4">
        <div class="flex items-center gap-2">
          <Button variant="outline">Cancel</Button>
          <Button>
            Submit <Icon icon={ArrowRightIcon} data-icon="inline-end" />
          </Button>
        </div>
        <div class="flex items-center gap-2">
          <Button variant="destructive">Delete</Button>
          <Button size="icon" aria-label="Next">
            <Icon icon={ArrowRightIcon} data-icon="inline-end" />
          </Button>
        </div>
      </div>
    </Example>
  )
}

function ButtonInvalidStates() {
  return (
    <Example title="Invalid States">
      <div class="flex flex-wrap items-center gap-2">
        <Button size="xs" aria-invalid="true">
          Default
        </Button>
        <Button size="xs" variant="secondary" aria-invalid="true">
          Secondary
        </Button>
        <Button size="xs" variant="outline" aria-invalid="true">
          Outline
        </Button>
        <Button size="xs" variant="ghost" aria-invalid="true">
          Ghost
        </Button>
        <Button size="xs" variant="destructive" aria-invalid="true">
          Destructive
        </Button>
        <Button size="xs" variant="link" aria-invalid="true">
          Link
        </Button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Button size="sm" aria-invalid="true">
          Default
        </Button>
        <Button size="sm" variant="secondary" aria-invalid="true">
          Secondary
        </Button>
        <Button size="sm" variant="outline" aria-invalid="true">
          Outline
        </Button>
        <Button size="sm" variant="ghost" aria-invalid="true">
          Ghost
        </Button>
        <Button size="sm" variant="destructive" aria-invalid="true">
          Destructive
        </Button>
        <Button size="sm" variant="link" aria-invalid="true">
          Link
        </Button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Button aria-invalid="true">Default</Button>
        <Button variant="secondary" aria-invalid="true">
          Secondary
        </Button>
        <Button variant="outline" aria-invalid="true">
          Outline
        </Button>
        <Button variant="ghost" aria-invalid="true">
          Ghost
        </Button>
        <Button variant="destructive" aria-invalid="true">
          Destructive
        </Button>
        <Button variant="link" aria-invalid="true">
          Link
        </Button>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Button size="lg" aria-invalid="true">
          Default
        </Button>
        <Button size="lg" variant="secondary" aria-invalid="true">
          Secondary
        </Button>
        <Button size="lg" variant="outline" aria-invalid="true">
          Outline
        </Button>
        <Button size="lg" variant="ghost" aria-invalid="true">
          Ghost
        </Button>
        <Button size="lg" variant="destructive" aria-invalid="true">
          Destructive
        </Button>
        <Button size="lg" variant="link" aria-invalid="true">
          Link
        </Button>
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
