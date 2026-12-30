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
  CommandTrigger,
} from '@/components/ui/command'
import {
  BellIcon,
  CalculatorIcon,
  CalendarIcon,
  ClipboardPasteIcon,
  CodeIcon,
  CopyIcon,
  CreditCardIcon,
  FileTextIcon,
  FolderIcon,
  FolderPlusIcon,
  HelpCircleIcon,
  HomeIcon,
  ImageIcon,
  InboxIcon,
  LayoutGridIcon,
  ListIcon,
  PlusIcon,
  ScissorsIcon,
  SettingsIcon,
  TrashIcon,
  UserIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from '@/lib/example-icons'

export default function CommandScrollableExample() {
  return (
    <Command>
      <CommandTrigger class="rounded-md border px-4 py-2">Open Menu</CommandTrigger>
      <CommandDialog aria-label="Command Palette">
        <CommandInput placeholder="Type a command or search..." />
        <CommandList class="max-h-72">
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Navigation">
            <CommandItem value="home">
              <HomeIcon />
              <span>Home</span>
              <CommandShortcut>⌘H</CommandShortcut>
            </CommandItem>
            <CommandItem value="inbox">
              <InboxIcon />
              <span>Inbox</span>
              <CommandShortcut>⌘I</CommandShortcut>
            </CommandItem>
            <CommandItem value="documents">
              <FileTextIcon />
              <span>Documents</span>
              <CommandShortcut>⌘D</CommandShortcut>
            </CommandItem>
            <CommandItem value="folders">
              <FolderIcon />
              <span>Folders</span>
              <CommandShortcut>⌘F</CommandShortcut>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Actions">
            <CommandItem value="new-file">
              <PlusIcon />
              <span>New File</span>
              <CommandShortcut>⌘N</CommandShortcut>
            </CommandItem>
            <CommandItem value="new-folder">
              <FolderPlusIcon />
              <span>New Folder</span>
              <CommandShortcut>⇧⌘N</CommandShortcut>
            </CommandItem>
            <CommandItem value="copy">
              <CopyIcon />
              <span>Copy</span>
              <CommandShortcut>⌘C</CommandShortcut>
            </CommandItem>
            <CommandItem value="cut">
              <ScissorsIcon />
              <span>Cut</span>
              <CommandShortcut>⌘X</CommandShortcut>
            </CommandItem>
            <CommandItem value="paste">
              <ClipboardPasteIcon />
              <span>Paste</span>
              <CommandShortcut>⌘V</CommandShortcut>
            </CommandItem>
            <CommandItem value="delete">
              <TrashIcon />
              <span>Delete</span>
              <CommandShortcut>⌫</CommandShortcut>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="View">
            <CommandItem value="grid-view">
              <LayoutGridIcon />
              <span>Grid View</span>
            </CommandItem>
            <CommandItem value="list-view">
              <ListIcon />
              <span>List View</span>
            </CommandItem>
            <CommandItem value="zoom-in">
              <ZoomInIcon />
              <span>Zoom In</span>
              <CommandShortcut>⌘+</CommandShortcut>
            </CommandItem>
            <CommandItem value="zoom-out">
              <ZoomOutIcon />
              <span>Zoom Out</span>
              <CommandShortcut>⌘-</CommandShortcut>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Account">
            <CommandItem value="profile">
              <UserIcon />
              <span>Profile</span>
              <CommandShortcut>⌘P</CommandShortcut>
            </CommandItem>
            <CommandItem value="billing">
              <CreditCardIcon />
              <span>Billing</span>
              <CommandShortcut>⌘B</CommandShortcut>
            </CommandItem>
            <CommandItem value="settings">
              <SettingsIcon />
              <span>Settings</span>
              <CommandShortcut>⌘S</CommandShortcut>
            </CommandItem>
            <CommandItem value="notifications">
              <BellIcon />
              <span>Notifications</span>
            </CommandItem>
            <CommandItem value="help-support">
              <HelpCircleIcon />
              <span>Help & Support</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Tools">
            <CommandItem value="calculator">
              <CalculatorIcon />
              <span>Calculator</span>
            </CommandItem>
            <CommandItem value="calendar">
              <CalendarIcon />
              <span>Calendar</span>
            </CommandItem>
            <CommandItem value="image-editor">
              <ImageIcon />
              <span>Image Editor</span>
            </CommandItem>
            <CommandItem value="code-editor">
              <CodeIcon />
              <span>Code Editor</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </Command>
  )
}
