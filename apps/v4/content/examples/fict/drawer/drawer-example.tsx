import { $state } from 'fict'
import { Example, ExampleWrapper } from '@/components/ui/example'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'

export default function DrawerExample() {
  return (
    <ExampleWrapper>
      <DrawerScrollableContent />
      <DrawerWithSides />
      <Example title="Demo">
        <DrawerDemoExample />
      </Example>
      <Example title="Swipe Handle">
        <DrawerSwipeHandleExample />
      </Example>
      <Example title="Custom Width and Height">
        <SwipeDrawers customSize />
      </Example>
      <Example title="Position">
        <SwipeDrawers />
      </Example>
      <Example title="Snap Points">
        <DrawerSnapPointsExample />
      </Example>
      <Example title="Nested">
        <DrawerNestedExample />
      </Example>
      <Example title="Non Modal">
        <DrawerNonModalExample />
      </Example>
    </ExampleWrapper>
  )
}

const DRAWER_SIDES = ['top', 'right', 'bottom', 'left'] as const

function DrawerWithSides() {
  return (
    <Example title="Sides">
      <div class="flex flex-wrap gap-2">
        {DRAWER_SIDES.map(side => (
          <Drawer key={side} direction={side === 'bottom' ? undefined : (side as 'top' | 'right' | 'left')}>
            <DrawerTrigger asChild>
              <Button variant="outline" class="capitalize style-sera:uppercase">
                {side}
              </Button>
            </DrawerTrigger>
            <DrawerContent class="data-[vaul-drawer-direction=bottom]:max-h-[50vh] data-[vaul-drawer-direction=top]:max-h-[50vh]">
              <DrawerHeader>
                <DrawerTitle>Move Goal</DrawerTitle>
                <DrawerDescription>Set your daily activity goal.</DrawerDescription>
              </DrawerHeader>
              <div class="no-scrollbar overflow-y-auto px-4">
                {Array.from({ length: 10 }).map((_, index) => (
                  <p
                    key={index}
                    class="mb-4 leading-normal style-lyra:mb-2 style-lyra:leading-relaxed style-sera:leading-relaxed"
                  >
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut
                    labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco
                    laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in
                    voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat
                    cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
                  </p>
                ))}
              </div>
              <DrawerFooter>
                <Button>Submit</Button>
                <DrawerClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        ))}
      </div>
    </Example>
  )
}

function DrawerScrollableContent() {
  return (
    <Example title="Scrollable Content">
      <Drawer direction="right">
        <DrawerTrigger asChild>
          <Button variant="outline">Scrollable Content</Button>
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Move Goal</DrawerTitle>
            <DrawerDescription>Set your daily activity goal.</DrawerDescription>
          </DrawerHeader>
          <div class="no-scrollbar overflow-y-auto px-4">
            {Array.from({ length: 10 }).map((_, index) => (
              <p
                key={index}
                class="mb-4 leading-normal style-lyra:mb-2 style-lyra:leading-relaxed style-sera:leading-relaxed"
              >
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut
                labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco
                laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in
                voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat
                non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
              </p>
            ))}
          </div>
          <DrawerFooter>
            <Button>Submit</Button>
            <DrawerClose asChild>
              <Button variant="outline">Cancel</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </Example>
  )
}

const activity = [400, 300, 200, 300, 200, 278, 189, 239, 300, 200, 278, 189, 349]

function DrawerDemoExample() {
  let goal = $state(350)
  const adjust = (amount: number) => {
    goal = Math.max(200, Math.min(400, goal + amount))
  }

  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">Open Drawer</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div class="mx-auto w-full max-w-sm">
          <DrawerHeader>
            <DrawerTitle>Move Goal</DrawerTitle>
            <DrawerDescription>Set your daily activity goal.</DrawerDescription>
          </DrawerHeader>
          <div class="p-4 pb-0">
            <div class="flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => adjust(-10)}
                disabled={goal <= 200}
                aria-label="Decrease"
              >
                −
              </Button>
              <div class="flex-1 text-center">
                <div class="text-7xl font-bold">{goal}</div>
                <div class="text-xs uppercase text-muted-foreground">Calories/day</div>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={() => adjust(10)}
                disabled={goal >= 400}
                aria-label="Increase"
              >
                +
              </Button>
            </div>
            <div class="mt-3 flex h-[120px] items-end gap-1" aria-label="Recent activity">
              {activity.map((value, index) => (
                <span key={index} class="flex-1 bg-primary" style={{ height: `${value / 4}%` }} />
              ))}
            </div>
          </div>
          <DrawerFooter>
            <Button>Submit</Button>
            <DrawerClose asChild>
              <Button variant="outline">Cancel</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

function DrawerSwipeHandleExample() {
  return (
    <Drawer showSwipeHandle handleOnly>
      <DrawerTrigger asChild>
        <Button variant="outline">Open drawer</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Drag to dismiss</DrawerTitle>
          <DrawerDescription>
            Swipe down on the handle. You can also press Enter while it has focus.
          </DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button>Close</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

function DrawerSnapPointsExample() {
  const stops = ['16rem', 0.65, 1] as const
  let snap = $state<number | string | null>(stops[0])
  return (
    <Drawer
      showSwipeHandle
      snapPoints={stops}
      activeSnapPoint={snap}
      onSnapPointChange={point => {
        snap = point
      }}
    >
      <DrawerTrigger asChild>
        <Button variant="outline">Open drawer</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Snap points</DrawerTitle>
          <DrawerDescription>Drag or use the arrow keys on the handle to change the height.</DrawerDescription>
        </DrawerHeader>
        <output>Current stop {snap}</output>
        <ul class="grid gap-2">
          {Array.from({ length: 18 }, (_, i) => (
            <li key={i} class="rounded-md bg-muted p-3">
              Entry {i + 1}
            </li>
          ))}
        </ul>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button>Close</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

function DrawerNestedExample() {
  return (
    <Drawer showSwipeHandle>
      <DrawerTrigger asChild>
        <Button variant="outline">Open drawer</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Publish report</DrawerTitle>
          <DrawerDescription>Review the summary before choosing where to publish.</DrawerDescription>
        </DrawerHeader>
        <Drawer direction="right">
          <DrawerTrigger asChild>
            <Button variant="secondary">Choose a channel</Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Destination</DrawerTitle>
              <DrawerDescription>Return to the report when ready.</DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <DrawerClose asChild>
                <Button>Back to report</Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button>Close</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

function DrawerNonModalExample() {
  let count = $state(0)
  return (
    <div class="flex flex-wrap gap-3">
      <Button
        onClick={() => {
          count++
        }}
      >
        Background clicks {count}
      </Button>
      <Drawer modal={false} disablePointerDismissal swipeDirection="right">
        <DrawerTrigger asChild>
          <Button variant="outline">Open drawer</Button>
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Inspector</DrawerTitle>
            <DrawerDescription>
              The page stays interactive. Use Close or Escape to dismiss this inspector.
            </DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose asChild>
              <Button>Close</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

const sides = [
  { label: 'Up', swipe: 'up', size: 'h-[50vh]' },
  { label: 'Right', swipe: 'right', size: 'w-xs sm:max-w-xs' },
  { label: 'Down', swipe: 'down', size: 'h-64' },
  { label: 'Left', swipe: 'left', size: 'w-xl max-w-dvw sm:max-w-xl' },
] as const

function SwipeDrawers(props: { customSize?: boolean }) {
  return (
    <div class="flex flex-wrap gap-2">
      {sides.map(side => (
        <Drawer key={side.swipe} swipeDirection={side.swipe} showSwipeHandle>
          <DrawerTrigger asChild>
            <Button variant="outline">{side.label}</Button>
          </DrawerTrigger>
          <DrawerContent class={props.customSize ? side.size : undefined}>
            <DrawerHeader>
              <DrawerTitle>{side.label} drawer</DrawerTitle>
              <DrawerDescription>Swipe {side.swipe} to close this drawer.</DrawerDescription>
            </DrawerHeader>
            <div class="flex-1 overflow-y-auto p-4">
              {props.customSize ? (
                Array.from({ length: 12 }, (_, index) => (
                  <p key={index} class="mb-4">
                    Activity {index + 1} — review the daily movement summary.
                  </p>
                ))
              ) : (
                <div class="h-80 w-full rounded-lg bg-muted"></div>
              )}
            </div>
            <DrawerFooter>
              <DrawerClose asChild>
                <Button variant="outline">Close</Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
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
