import {
  Check as CheckIcon,
  ChevronRight as ChevronRightIcon,
  CircleUser as CircleUserIcon,
  Clock as ClockIcon,
  FileText as FileTextIcon,
  GitBranch as GitBranchIcon,
  Search as SearchIcon,
} from 'lucide'
import { Icon } from '@/components/ui/icon'
import { Toaster, toast } from '@/components/ui/sonner'

import { Example, ExampleWrapper } from '@/components/ui/example'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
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
import { Marker, MarkerContent, MarkerIcon } from '@/components/ui/marker'
import { Spinner } from '@/components/ui/spinner'

export default function MarkerExamples() {
  return (
    <Toaster>
      <ExampleWrapper>
        <MarkerExample />
        <MarkerBorder />
        <MarkerSeparator />
        <MarkerAccordion />
        <MarkerDrawer />
      </ExampleWrapper>
    </Toaster>
  )
}

function MarkerExample() {
  return (
    <Example title="Markers" class="gap-8">
      <Marker>
        <MarkerContent>A default marker</MarkerContent>
      </Marker>
      <Marker>
        <MarkerIcon>
          <Icon icon={FileTextIcon} />
        </MarkerIcon>
        <MarkerContent>Marker with icon</MarkerContent>
      </Marker>
      <Marker role="status">
        <MarkerIcon>
          <Spinner />
        </MarkerIcon>
        <MarkerContent>Marker with a spinner</MarkerContent>
      </Marker>
      <Marker role="status">
        <MarkerIcon>
          <Spinner />
        </MarkerIcon>
        <MarkerContent class="shimmer">Marker with shimmer effect</MarkerContent>
      </Marker>
      <Marker role="status">
        <MarkerContent class="shimmer">Thinking...</MarkerContent>
      </Marker>
      <Marker asChild>
        <a href="#">
          <MarkerIcon>
            <Icon icon={GitBranchIcon} />
          </MarkerIcon>
          <MarkerContent>Marker as a link</MarkerContent>
        </a>
      </Marker>
      <Marker asChild>
        <button
          onClick={() => toast('You clicked the button')}
          class="transition-colors hover:text-foreground"
        >
          <MarkerIcon>
            <Icon icon={ClockIcon} />
          </MarkerIcon>
          <MarkerContent class="flex-1">
            <div>Marker as a button</div>
          </MarkerContent>
          <MarkerIcon>
            <Icon icon={ChevronRightIcon} />
          </MarkerIcon>
        </button>
      </Marker>
      <Marker>
        <MarkerIcon>
          <Icon icon={CircleUserIcon} />
        </MarkerIcon>
        <MarkerContent>Rhea joined the chat</MarkerContent>
      </Marker>
      <Marker class="justify-center">
        <MarkerContent>
          <strong class="font-medium">Olivia Rose</strong> left the chat
        </MarkerContent>
      </Marker>
      <Marker class="flex-col">
        <MarkerIcon>
          <Icon icon={FileTextIcon} />
        </MarkerIcon>
        <MarkerContent>Marker with icon at the top</MarkerContent>
      </Marker>
    </Example>
  )
}

function MarkerBorder() {
  return (
    <Example title="Border" class="gap-3">
      <Marker variant="border">
        <MarkerIcon>
          <Icon icon={GitBranchIcon} />
        </MarkerIcon>
        <MarkerContent>Switched to release-candidate</MarkerContent>
      </Marker>
      <Marker variant="border">
        <MarkerIcon>
          <Icon icon={SearchIcon} />
        </MarkerIcon>
        <MarkerContent>Reviewed 8 related files</MarkerContent>
      </Marker>
      <Marker variant="border">
        <MarkerIcon>
          <Icon icon={FileTextIcon} />
        </MarkerIcon>
        <MarkerContent>Opened implementation notes</MarkerContent>
      </Marker>
    </Example>
  )
}

function MarkerSeparator() {
  return (
    <Example title="Separator" class="gap-8">
      <Marker variant="separator">
        <MarkerContent>Worked for 42s</MarkerContent>
      </Marker>
      <Marker variant="separator" role="status">
        <MarkerIcon>
          <Spinner />
        </MarkerIcon>
        <MarkerContent>Compacting conversation</MarkerContent>
      </Marker>
      <Marker variant="separator" role="status">
        <MarkerContent class="shimmer">Reading 4 files</MarkerContent>
      </Marker>
      <Marker variant="separator">
        <MarkerIcon>
          <Icon icon={CheckIcon} />
        </MarkerIcon>
        <MarkerContent>Conversation compacted</MarkerContent>
      </Marker>
      <Marker variant="separator">
        <MarkerContent>
          With a <a href="#">link to learn more</a>
        </MarkerContent>
      </Marker>
      <Marker variant="separator">
        <MarkerContent>
          <Button variant="outline">
            <Icon icon={GitBranchIcon} />
            Button
          </Button>
        </MarkerContent>
      </Marker>
    </Example>
  )
}

function MarkerAccordion() {
  return (
    <Example title="Accordion" containerClassName="min-h-72">
      <Accordion type="single" collapsible>
        <AccordionItem value="1">
          <AccordionTrigger>
            <Marker>
              <MarkerIcon>
                <Icon icon={ClockIcon} />
              </MarkerIcon>
              <MarkerContent>Worked for 42s</MarkerContent>
            </Marker>
          </AccordionTrigger>
          <AccordionContent>
            <p class="text-sm text-muted-foreground">
              The user asked for a list of all the files in the current directory. The assistant responded
              with a list of all the files in the current directory.
            </p>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Example>
  )
}

function MarkerDrawer() {
  return (
    <Example title="Drawer">
      <Drawer direction="right">
        <Marker variant="separator">
          <DrawerTrigger asChild>
            <Button variant="outline">
              <Icon icon={SearchIcon} data-icon="inline-start" />
              Explored 4 files
            </Button>
          </DrawerTrigger>
        </Marker>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>File Activity</DrawerTitle>
            <DrawerDescription>Files read while preparing the response.</DrawerDescription>
          </DrawerHeader>
          <div class="grid gap-3 px-4 text-sm">
            <div class="flex items-center justify-between gap-4 rounded-md border px-3 py-2">
              <span class="truncate">app/chat/page.tsx</span>
              <span class="text-muted-foreground">read</span>
            </div>
            <div class="flex items-center justify-between gap-4 rounded-md border px-3 py-2">
              <span class="truncate">components/message.tsx</span>
              <span class="text-muted-foreground">read</span>
            </div>
            <div class="flex items-center justify-between gap-4 rounded-md border px-3 py-2">
              <span class="truncate">lib/ai.ts</span>
              <span class="text-muted-foreground">read</span>
            </div>
          </div>
          <DrawerFooter>
            <DrawerClose asChild>
              <Button variant="outline">Close</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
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
