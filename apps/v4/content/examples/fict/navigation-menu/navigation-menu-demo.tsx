import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'
import { CircleAlertIcon, CircleCheckIcon, CircleDashedIcon } from '@/lib/example-icons'

const gettingStarted = [
  ['Introduction', 'Re-usable components built with Tailwind CSS.', '/docs'],
  ['Installation', 'How to install dependencies and structure your app.', '/docs/installation'],
  ['Typography', 'Styles for headings, paragraphs, lists...etc', '/docs/components/fict/typography'],
]
const components = [
  [
    'Alert Dialog',
    'A modal dialog that interrupts the user with important content and expects a response.',
    '/docs/components/fict/alert-dialog',
  ],
  ['Hover Card', 'For sighted users to preview content available behind a link.', '/docs/components/fict/hover-card'],
  [
    'Progress',
    'Displays an indicator showing the completion progress of a task, typically displayed as a progress bar.',
    '/docs/components/fict/progress',
  ],
  ['Scroll-area', 'Visually or semantically separates content.', '/docs/components/fict/scroll-area'],
  [
    'Tabs',
    'A set of layered sections of content—known as tab panels—that are displayed one at a time.',
    '/docs/components/fict/tabs',
  ],
  [
    'Tooltip',
    'A popup that displays information related to an element when the element receives keyboard focus or the mouse hovers over it.',
    '/docs/components/fict/tooltip',
  ],
]

function Links(props: { items: string[][] }) {
  return (
    <ul class="grid gap-3 p-4">
      {props.items.map(([title, description, href]) => (
        <li key={href}>
          <NavigationMenuLink href={href}>
            <strong class="block">{title}</strong>
            <small>{description}</small>
          </NavigationMenuLink>
        </li>
      ))}
    </ul>
  )
}

export default function NavigationMenuDemoExample() {
  return (
    <NavigationMenu class="max-w-full [&>div]:min-w-0">
      <NavigationMenuList class="flex-wrap">
        <NavigationMenuItem>
          <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
          <NavigationMenuContent>
            <Links items={gettingStarted} />
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Components</NavigationMenuTrigger>
          <NavigationMenuContent>
            <Links items={components} />
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>With Icon</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul class="grid w-48 gap-1">
              <li>
                <NavigationMenuLink
                  href="/docs/components/fict/alert"
                  class="flex flex-row items-center gap-2 space-y-0"
                >
                  <CircleAlertIcon class="size-4" />
                  Backlog
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink
                  href="/docs/components/fict/progress"
                  class="flex flex-row items-center gap-2 space-y-0"
                >
                  <CircleDashedIcon class="size-4" />
                  To Do
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink
                  href="/docs/components/fict/checkbox"
                  class="flex flex-row items-center gap-2 space-y-0"
                >
                  <CircleCheckIcon class="size-4" />
                  Done
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="/docs">Docs</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
