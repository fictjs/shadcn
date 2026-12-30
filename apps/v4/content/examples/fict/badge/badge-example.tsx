import {
  ArrowRight as ArrowRightIcon,
  ArrowUpRight as ArrowUpRightIcon,
  BadgeCheck as BadgeCheckIcon,
} from 'lucide'
import { Icon } from '@/components/ui/icon'
import { Example, ExampleWrapper } from '@/components/ui/example'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'

export default function BadgeExample() {
  return (
    <ExampleWrapper class="lg:grid-cols-1">
      <BadgeVariants />
      <BadgeWithIconLeft />
      <BadgeWithIconRight />
      <BadgeWithSpinner />
      <BadgeAsLink />
      <BadgeLongText />
      <BadgeCustomColors />
    </ExampleWrapper>
  )
}

function BadgeVariants() {
  return (
    <Example title="Variants">
      <div class="flex flex-wrap gap-2 style-sera:gap-6">
        <Badge>Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="destructive">Destructive</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="ghost">Ghost</Badge>
        <Badge variant="link">Link</Badge>
      </div>
    </Example>
  )
}

function BadgeWithIconLeft() {
  return (
    <Example title="Icon Left" class="max-w-fit">
      <div class="flex flex-wrap gap-2 style-sera:gap-6">
        <Badge>
          <Icon icon={BadgeCheckIcon} data-icon="inline-start" />
          Default
        </Badge>
        <Badge variant="secondary">
          <Icon icon={BadgeCheckIcon} data-icon="inline-start" />
          Secondary
        </Badge>
        <Badge variant="destructive">
          <Icon icon={BadgeCheckIcon} data-icon="inline-start" />
          Destructive
        </Badge>
        <Badge variant="outline">
          <Icon icon={BadgeCheckIcon} data-icon="inline-start" />
          Outline
        </Badge>
        <Badge variant="ghost">
          <Icon icon={BadgeCheckIcon} data-icon="inline-start" />
          Ghost
        </Badge>
        <Badge variant="link">
          <Icon icon={BadgeCheckIcon} data-icon="inline-start" />
          Link
        </Badge>
      </div>
    </Example>
  )
}

function BadgeWithIconRight() {
  return (
    <Example title="Icon Right" class="max-w-fit">
      <div class="flex flex-wrap gap-2 style-sera:gap-6">
        <Badge>
          Default
          <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Badge>
        <Badge variant="secondary">
          Secondary
          <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Badge>
        <Badge variant="destructive">
          Destructive
          <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Badge>
        <Badge variant="outline">
          Outline
          <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Badge>
        <Badge variant="ghost">
          Ghost
          <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Badge>
        <Badge variant="link">
          Link
          <Icon icon={ArrowRightIcon} data-icon="inline-end" />
        </Badge>
      </div>
    </Example>
  )
}

function BadgeWithSpinner() {
  return (
    <Example title="With Spinner" class="max-w-fit">
      <div class="flex flex-wrap gap-2 style-sera:gap-6">
        <Badge>
          <Spinner data-icon="inline-start" />
          Default
        </Badge>
        <Badge variant="secondary">
          <Spinner data-icon="inline-start" />
          Secondary
        </Badge>
        <Badge variant="destructive">
          <Spinner data-icon="inline-start" />
          Destructive
        </Badge>
        <Badge variant="outline">
          <Spinner data-icon="inline-start" />
          Outline
        </Badge>
        <Badge variant="ghost">
          <Spinner data-icon="inline-start" />
          Ghost
        </Badge>
        <Badge variant="link">
          <Spinner data-icon="inline-start" />
          Link
        </Badge>
      </div>
    </Example>
  )
}

function BadgeAsLink() {
  return (
    <Example title="asChild">
      <div class="flex flex-wrap gap-2 style-sera:gap-6">
        <Badge asChild>
          <a href="#">
            Link <Icon icon={ArrowUpRightIcon} data-icon="inline-end" />
          </a>
        </Badge>
        <Badge asChild variant="secondary">
          <a href="#">
            Link <Icon icon={ArrowUpRightIcon} data-icon="inline-end" />
          </a>
        </Badge>
        <Badge asChild variant="destructive">
          <a href="#">
            Link <Icon icon={ArrowUpRightIcon} data-icon="inline-end" />
          </a>
        </Badge>
        <Badge asChild variant="outline">
          <a href="#">
            Link <Icon icon={ArrowUpRightIcon} data-icon="inline-end" />
          </a>
        </Badge>
        <Badge asChild variant="ghost">
          <a href="#">
            Link <Icon icon={ArrowUpRightIcon} data-icon="inline-end" />
          </a>
        </Badge>
        <Badge asChild variant="link">
          <a href="#">
            Link <Icon icon={ArrowUpRightIcon} data-icon="inline-end" />
          </a>
        </Badge>
      </div>
    </Example>
  )
}

function BadgeLongText() {
  return (
    <Example title="Long Text">
      <div class="flex flex-wrap gap-2 style-sera:gap-6">
        <Badge variant="secondary" class="h-auto max-w-full whitespace-normal">A badge with a lot of text to see how it wraps</Badge>
      </div>
    </Example>
  )
}

function BadgeCustomColors() {
  return (
    <Example title="Custom Colors" class="max-w-fit">
      <div class="flex flex-wrap gap-2 style-sera:gap-6">
        <Badge class="bg-blue-600 text-blue-50 dark:bg-blue-600 dark:text-blue-50">Blue</Badge>
        <Badge class="bg-green-600 text-green-50 dark:bg-green-600 dark:text-green-50">Green</Badge>
        <Badge class="bg-sky-600 text-sky-50 dark:bg-sky-600 dark:text-sky-50">Sky</Badge>
        <Badge class="bg-purple-600 text-purple-50 dark:bg-purple-600 dark:text-purple-50">Purple</Badge>
        <Badge class="bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">Blue</Badge>
        <Badge class="bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300">Green</Badge>
        <Badge class="bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300">Sky</Badge>
        <Badge class="bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300">Purple</Badge>
        <Badge class="bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300">Red</Badge>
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
