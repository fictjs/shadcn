import {
  Bell as BellIcon,
  Calculator as CalculatorIcon,
  Calendar as CalendarIcon,
  ClipboardPaste as ClipboardPasteIcon,
  Code as CodeIcon,
  Copy as CopyIcon,
  CreditCard as CreditCardIcon,
  FileText as FileTextIcon,
  Folder as FolderIcon,
  FolderPlus as FolderPlusIcon,
  HelpCircle as HelpCircleIcon,
  Home as HomeIcon,
  Image as ImageIcon,
  Inbox as InboxIcon,
  LayoutGrid as LayoutGridIcon,
  List as ListIcon,
  Plus as PlusIcon,
  Scissors as ScissorsIcon,
  Settings as SettingsIcon,
  Smile as SmileIcon,
  Trash as TrashIcon,
  User as UserIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
} from 'lucide'
import { Icon } from '@/components/ui/icon'
import { $state } from 'fict'
import { Example, ExampleWrapper } from '@/components/ui/example'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command'

export default function CommandExample() {
  return (
    <ExampleWrapper>
      <CommandInline />
      <CommandBasic />
      <CommandWithShortcuts />
      <CommandWithGroups />
      <CommandManyItems />
    </ExampleWrapper>
  )
}

function CommandInline() {
  return (
    <Example title="Inline">
      <Card class="w-full p-0">
        <CardContent class="p-0">
          <Command>
            <CommandInput placeholder="Type a command or search..." />
            <CommandList>
              <CommandEmpty>No results found.</CommandEmpty>
              <CommandGroup heading="Suggestions">
                <CommandItem>
                  <Icon icon={CalendarIcon} />
                  <span>Calendar</span>
                </CommandItem>
                <CommandItem>
                  <Icon icon={SmileIcon} />
                  <span>Search Emoji</span>
                </CommandItem>
                <CommandItem>
                  <Icon icon={CalculatorIcon} />
                  <span>Calculator</span>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="Settings">
                <CommandItem>
                  <Icon icon={UserIcon} />
                  <span>Profile</span>
                  <CommandShortcut>⌘P</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <Icon icon={CreditCardIcon} />
                  <span>Billing</span>
                  <CommandShortcut>⌘B</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <Icon icon={SettingsIcon} />
                  <span>Settings</span>
                  <CommandShortcut>⌘S</CommandShortcut>
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </CardContent>
      </Card>
    </Example>
  )
}

function CommandBasic() {
  let open = $state(false)
  function setOpen(value: typeof open) {
    open = value
  }

  return (
    <Example title="Basic">
      <div class="flex flex-col gap-4">
        <Button onClick={() => setOpen(true)} variant="outline" class="w-fit">
          Open Menu
        </Button>
        <CommandDialog open={open} onOpenChange={setOpen}>
          <Command>
            <CommandInput placeholder="Type a command or search..." />
            <CommandList>
              <CommandEmpty>No results found.</CommandEmpty>
              <CommandGroup heading="Suggestions">
                <CommandItem>Calendar</CommandItem>
                <CommandItem>Search Emoji</CommandItem>
                <CommandItem>Calculator</CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </CommandDialog>
      </div>
    </Example>
  )
}

function CommandWithShortcuts() {
  let open = $state(false)
  function setOpen(value: typeof open) {
    open = value
  }

  return (
    <Example title="With Shortcuts">
      <div class="flex flex-col gap-4">
        <Button onClick={() => setOpen(true)} variant="outline" class="w-fit">
          Open Menu
        </Button>
        <CommandDialog open={open} onOpenChange={setOpen}>
          <Command>
            <CommandInput placeholder="Type a command or search..." />
            <CommandList>
              <CommandEmpty>No results found.</CommandEmpty>
              <CommandGroup heading="Settings">
                <CommandItem>
                  <Icon icon={UserIcon} />
                  <span>Profile</span>
                  <CommandShortcut>⌘P</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <Icon icon={CreditCardIcon} />
                  <span>Billing</span>
                  <CommandShortcut>⌘B</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <Icon icon={SettingsIcon} />
                  <span>Settings</span>
                  <CommandShortcut>⌘S</CommandShortcut>
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </CommandDialog>
      </div>
    </Example>
  )
}

function CommandWithGroups() {
  let open = $state(false)
  function setOpen(value: typeof open) {
    open = value
  }

  return (
    <Example title="With Groups">
      <div class="flex flex-col gap-4">
        <Button onClick={() => setOpen(true)} variant="outline" class="w-fit">
          Open Menu
        </Button>
        <CommandDialog open={open} onOpenChange={setOpen}>
          <Command>
            <CommandInput placeholder="Type a command or search..." />
            <CommandList>
              <CommandEmpty>No results found.</CommandEmpty>
              <CommandGroup heading="Suggestions">
                <CommandItem>
                  <Icon icon={CalendarIcon} />
                  <span>Calendar</span>
                </CommandItem>
                <CommandItem>
                  <Icon icon={SmileIcon} />
                  <span>Search Emoji</span>
                </CommandItem>
                <CommandItem>
                  <Icon icon={CalculatorIcon} />
                  <span>Calculator</span>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="Settings">
                <CommandItem>
                  <Icon icon={UserIcon} />
                  <span>Profile</span>
                  <CommandShortcut>⌘P</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <Icon icon={CreditCardIcon} />
                  <span>Billing</span>
                  <CommandShortcut>⌘B</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <Icon icon={SettingsIcon} />
                  <span>Settings</span>
                  <CommandShortcut>⌘S</CommandShortcut>
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </CommandDialog>
      </div>
    </Example>
  )
}

function CommandManyItems() {
  let open = $state(false)
  function setOpen(value: typeof open) {
    open = value
  }

  return (
    <Example title="Many Groups & Items">
      <div class="flex flex-col gap-4">
        <Button onClick={() => setOpen(true)} variant="outline" class="w-fit">
          Open Menu
        </Button>
        <CommandDialog open={open} onOpenChange={setOpen}>
          <Command>
            <CommandInput placeholder="Type a command or search..." />
            <CommandList>
              <CommandEmpty>No results found.</CommandEmpty>
              <CommandGroup heading="Navigation">
                <CommandItem>
                  <Icon icon={HomeIcon} />
                  <span>Home</span>
                  <CommandShortcut>⌘H</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <Icon icon={InboxIcon} />
                  <span>Inbox</span>
                  <CommandShortcut>⌘I</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <Icon icon={FileTextIcon} />
                  <span>Documents</span>
                  <CommandShortcut>⌘D</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <Icon icon={FolderIcon} />
                  <span>Folders</span>
                  <CommandShortcut>⌘F</CommandShortcut>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="Actions">
                <CommandItem>
                  <Icon icon={PlusIcon} />
                  <span>New File</span>
                  <CommandShortcut>⌘N</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <Icon icon={FolderPlusIcon} />
                  <span>New Folder</span>
                  <CommandShortcut>⇧⌘N</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <Icon icon={CopyIcon} />
                  <span>Copy</span>
                  <CommandShortcut>⌘C</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <Icon icon={ScissorsIcon} />
                  <span>Cut</span>
                  <CommandShortcut>⌘X</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <Icon icon={ClipboardPasteIcon} />
                  <span>Paste</span>
                  <CommandShortcut>⌘V</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <Icon icon={TrashIcon} />
                  <span>Delete</span>
                  <CommandShortcut>⌫</CommandShortcut>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="View">
                <CommandItem>
                  <Icon icon={LayoutGridIcon} />
                  <span>Grid View</span>
                </CommandItem>
                <CommandItem>
                  <Icon icon={ListIcon} />
                  <span>List View</span>
                </CommandItem>
                <CommandItem>
                  <Icon icon={ZoomInIcon} />
                  <span>Zoom In</span>
                  <CommandShortcut>⌘+</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <Icon icon={ZoomOutIcon} />
                  <span>Zoom Out</span>
                  <CommandShortcut>⌘-</CommandShortcut>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="Account">
                <CommandItem>
                  <Icon icon={UserIcon} />
                  <span>Profile</span>
                  <CommandShortcut>⌘P</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <Icon icon={CreditCardIcon} />
                  <span>Billing</span>
                  <CommandShortcut>⌘B</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <Icon icon={SettingsIcon} />
                  <span>Settings</span>
                  <CommandShortcut>⌘S</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <Icon icon={BellIcon} />
                  <span>Notifications</span>
                </CommandItem>
                <CommandItem>
                  <Icon icon={HelpCircleIcon} />
                  <span>Help & Support</span>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="Tools">
                <CommandItem>
                  <Icon icon={CalculatorIcon} />
                  <span>Calculator</span>
                </CommandItem>
                <CommandItem>
                  <Icon icon={CalendarIcon} />
                  <span>Calendar</span>
                </CommandItem>
                <CommandItem>
                  <Icon icon={ImageIcon} />
                  <span>Image Editor</span>
                </CommandItem>
                <CommandItem>
                  <Icon icon={CodeIcon} />
                  <span>Code Editor</span>
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </CommandDialog>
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
