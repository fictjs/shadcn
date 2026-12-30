import { CircleAlertIcon } from '@/lib/example-icons'
import { Fragment, type JSX } from 'fict'
import { Example, ExampleWrapper } from '@/components/ui/example'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu'

const components: { title: string; href: string; description: string }[] = [
  {
    title: 'Alert Dialog',
    href: '/docs/components/fict/alert-dialog',
    description: 'A modal dialog that interrupts the user with important content and expects a response.',
  },
  {
    title: 'Hover Card',
    href: '/docs/components/fict/hover-card',
    description: 'For sighted users to preview content available behind a link.',
  },
  {
    title: 'Progress',
    href: '/docs/components/fict/progress',
    description:
      'Displays an indicator showing the completion progress of a task, typically displayed as a progress bar.',
  },
  {
    title: 'Scroll-area',
    href: '/docs/components/fict/scroll-area',
    description: 'Visually or semantically separates content.',
  },
  {
    title: 'Tabs',
    href: '/docs/components/fict/tabs',
    description: 'A set of layered sections of content—known as tab panels—that are displayed one at a time.',
  },
  {
    title: 'Tooltip',
    href: '/docs/components/fict/tooltip',
    description:
      'A popup that displays information related to an element when the element receives keyboard focus or the mouse hovers over it.',
  },
]

export default function NavigationMenuExample() {
  return (
    <ExampleWrapper class="lg:grid-cols-1">
      <Example title="Basic">
        <NavigationMenu class="max-w-full [&>div]:min-w-0" aria-label="Quick start">
          <NavigationMenuList class="flex-wrap">
            <GuideLinks />
            <StatusLinks />
            <NavigationMenuItem>
              <NavigationMenuLink asChild class={navigationMenuTriggerStyle()}>
                <a href="/docs">Documentation</a>
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </Example>
      <NavigationMenuWithViewport />
      <NavigationMenuWithoutViewport />
    </ExampleWrapper>
  )
}

function GuideLinks() {
  return (
    <Fragment>
      <NavigationMenuItem>
        <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
        <NavigationMenuContent>
          <ul class="max-w-[calc(100vw-3rem)] w-96">
            <ListItem href="/docs" title="Introduction">
              Re-usable components built with Tailwind CSS.
            </ListItem>
            <ListItem href="/docs/installation" title="Installation">
              How to install dependencies and structure your app.
            </ListItem>
            <ListItem href="/docs/components/fict/typography" title="Typography">
              Styles for headings, paragraphs, lists...etc
            </ListItem>
          </ul>
        </NavigationMenuContent>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuTrigger>Components</NavigationMenuTrigger>
        <NavigationMenuContent>
          <ul class="grid max-w-[calc(100vw-3rem)] w-[400px] gap-1 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
            {components.map(component => (
              <ListItem key={component.title} title={component.title} href={component.href}>
                {component.description}
              </ListItem>
            ))}
          </ul>
        </NavigationMenuContent>
      </NavigationMenuItem>
    </Fragment>
  )
}

function StatusLinks() {
  return (
    <NavigationMenuItem>
      <NavigationMenuTrigger>With Icon</NavigationMenuTrigger>
      <NavigationMenuContent>
        <ul class="grid w-[200px]">
          <li>
            <NavigationMenuLink asChild>
              <a href="/docs/components/fict/alert" class="flex-row items-center gap-2">
                <CircleAlertIcon />
                Backlog
              </a>
            </NavigationMenuLink>
            <NavigationMenuLink asChild>
              <a href="/docs/components/fict/progress" class="flex-row items-center gap-2">
                <CircleAlertIcon />
                To Do
              </a>
            </NavigationMenuLink>
            <NavigationMenuLink asChild>
              <a href="/docs/components/fict/checkbox">
                <CircleAlertIcon />
                Done
              </a>
            </NavigationMenuLink>
          </li>
        </ul>
      </NavigationMenuContent>
    </NavigationMenuItem>
  )
}

function NavigationMenuWithViewport() {
  return (
    <Example title="With Viewport">
      <NavigationMenu class="max-w-full [&>div]:min-w-0">
        <NavigationMenuList class="flex-wrap">
          <GuideLinks />
          <NavigationMenuItem>
            <NavigationMenuLink asChild class={navigationMenuTriggerStyle()}>
              <a href="/docs">Documentation</a>
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </Example>
  )
}

function NavigationMenuWithoutViewport() {
  return (
    <Example title="Without Viewport">
      <NavigationMenu class="max-w-full [&>div]:min-w-0" viewport={false}>
        <NavigationMenuList class="flex-wrap">
          <NavigationMenuItem>
            <NavigationMenuLink asChild class={navigationMenuTriggerStyle()}>
              <a href="/docs">Documentation</a>
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>List</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul class="max-w-[calc(100vw-3rem)] w-72">
                <li>
                  <NavigationMenuLink asChild>
                    <a href="/components">
                      <div class="flex flex-col">
                        <div class="font-medium style-sera:font-heading style-sera:tracking-wide style-sera:uppercase">
                          Components
                        </div>
                        <div class="text-muted-foreground style-sera:mt-0.5 style-sera:leading-relaxed">
                          Browse all components in the library.
                        </div>
                      </div>
                    </a>
                  </NavigationMenuLink>
                  <NavigationMenuLink asChild>
                    <a href="/docs">
                      <div class="flex flex-col">
                        <div class="font-medium style-sera:font-heading style-sera:tracking-wide style-sera:uppercase">
                          Documentation
                        </div>
                        <div class="text-muted-foreground style-sera:mt-0.5 style-sera:leading-relaxed">
                          Learn how to use the library.
                        </div>
                      </div>
                    </a>
                  </NavigationMenuLink>
                  <NavigationMenuLink asChild>
                    <a href="/docs/changelog">
                      <div class="flex flex-col">
                        <div class="font-medium style-sera:font-heading style-sera:tracking-wide style-sera:uppercase">
                          Changelog
                        </div>
                        <div class="text-muted-foreground style-sera:mt-0.5 style-sera:leading-relaxed">
                          Read the latest release notes.
                        </div>
                      </div>
                    </a>
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Simple List</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul>
                <li>
                  <NavigationMenuLink asChild>
                    <a href="/components">Components</a>
                  </NavigationMenuLink>
                  <NavigationMenuLink asChild>
                    <a href="/docs">Documentation</a>
                  </NavigationMenuLink>
                  <NavigationMenuLink asChild>
                    <a href="/blocks">Blocks</a>
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <StatusLinks />
        </NavigationMenuList>
      </NavigationMenu>
    </Example>
  )
}

function ListItem({ title, children, href, ...props }: JSX.IntrinsicElements['li'] & { href: string }) {
  return (
    <li {...props}>
      <NavigationMenuLink asChild>
        <a href={href}>
          <div class="flex flex-col gap-1 style-vega:text-sm style-nova:text-sm style-lyra:text-xs style-maia:text-sm style-mira:text-xs style-luma:text-sm">
            <div class="leading-none font-medium style-sera:font-heading style-sera:tracking-wide style-sera:uppercase">
              {title}
            </div>
            <div class="line-clamp-2 text-muted-foreground style-sera:mt-0.5 style-sera:leading-relaxed">
              {children}
            </div>
          </div>
        </a>
      </NavigationMenuLink>
    </li>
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
