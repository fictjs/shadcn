import {
  CreditCard as CreditCardIcon,
  Download as DownloadIcon,
  FilePlus as FilePlusIcon,
  Folder as FolderIcon,
  FolderOpen as FolderOpenIcon,
  FolderPlus as FolderPlusIcon,
  History as HistoryIcon,
  LogOut as LogOutIcon,
  Palette as PaletteIcon,
  PanelBottom as PanelBottomIcon,
  PanelLeft as PanelLeftIcon,
  Save as SaveIcon,
  Settings as SettingsIcon,
  User as UserIcon,
} from 'lucide'
import { Icon } from '@/components/ui/icon'
import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuPortal, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator,
  DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export default function DropdownMenuComplexExample() {
  let view = $state({ sidebar: true, status: false })
  let theme = $state('light')
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="outline">Complex Menu</Button></DropdownMenuTrigger>
      <DropdownMenuContent class="max-h-72 w-44 overflow-y-auto">
        <DropdownMenuGroup><DropdownMenuLabel>File</DropdownMenuLabel>
          <DropdownMenuItem><Icon icon={FilePlusIcon} />New File<DropdownMenuShortcut>⌘N</DropdownMenuShortcut></DropdownMenuItem>
          <DropdownMenuItem><Icon icon={FolderPlusIcon} />New Folder<DropdownMenuShortcut>⇧⌘N</DropdownMenuShortcut></DropdownMenuItem>
          <DropdownMenuSub><DropdownMenuSubTrigger><Icon icon={HistoryIcon} />Open Recent</DropdownMenuSubTrigger><DropdownMenuPortal><DropdownMenuSubContent><DropdownMenuGroup><DropdownMenuLabel>Recent Projects</DropdownMenuLabel><DropdownMenuItem><Icon icon={FolderIcon} />Project Alpha</DropdownMenuItem><DropdownMenuItem><Icon icon={FolderIcon} />Project Beta</DropdownMenuItem><DropdownMenuSub><DropdownMenuSubTrigger>More Projects</DropdownMenuSubTrigger><DropdownMenuPortal><DropdownMenuSubContent><DropdownMenuItem>Project Gamma</DropdownMenuItem><DropdownMenuItem>Project Delta</DropdownMenuItem></DropdownMenuSubContent></DropdownMenuPortal></DropdownMenuSub></DropdownMenuGroup><DropdownMenuSeparator /><DropdownMenuItem><Icon icon={FolderOpenIcon} />Browse...</DropdownMenuItem></DropdownMenuSubContent></DropdownMenuPortal></DropdownMenuSub>
          <DropdownMenuSeparator /><DropdownMenuItem><Icon icon={SaveIcon} />Save<DropdownMenuShortcut>⌘S</DropdownMenuShortcut></DropdownMenuItem><DropdownMenuItem><Icon icon={DownloadIcon} />Export<DropdownMenuShortcut>⇧⌘E</DropdownMenuShortcut></DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup><DropdownMenuLabel>View</DropdownMenuLabel><DropdownMenuCheckboxItem checked={view.sidebar} onCheckedChange={sidebar => { view = { ...view, sidebar: sidebar === true } }}><Icon icon={PanelLeftIcon} />Show Sidebar</DropdownMenuCheckboxItem><DropdownMenuCheckboxItem checked={view.status} onCheckedChange={status => { view = { ...view, status: status === true } }}><Icon icon={PanelBottomIcon} />Show Status Bar</DropdownMenuCheckboxItem><DropdownMenuSub><DropdownMenuSubTrigger><Icon icon={PaletteIcon} />Theme</DropdownMenuSubTrigger><DropdownMenuPortal><DropdownMenuSubContent><DropdownMenuLabel>Appearance</DropdownMenuLabel><DropdownMenuRadioGroup value={theme} onValueChange={value => { theme = value }}>{['Light', 'Dark', 'System'].map(label => <DropdownMenuRadioItem key={label} value={label.toLowerCase()}>{label}</DropdownMenuRadioItem>)}</DropdownMenuRadioGroup></DropdownMenuSubContent></DropdownMenuPortal></DropdownMenuSub></DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup><DropdownMenuLabel>Account</DropdownMenuLabel><DropdownMenuItem><Icon icon={UserIcon} />Profile<DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut></DropdownMenuItem><DropdownMenuItem><Icon icon={CreditCardIcon} />Billing</DropdownMenuItem><DropdownMenuSub><DropdownMenuSubTrigger><Icon icon={SettingsIcon} />Settings</DropdownMenuSubTrigger><DropdownMenuPortal><DropdownMenuSubContent><DropdownMenuLabel>Preferences</DropdownMenuLabel><DropdownMenuItem>Keyboard Shortcuts</DropdownMenuItem><DropdownMenuItem>Language</DropdownMenuItem><DropdownMenuSub><DropdownMenuSubTrigger>Notifications</DropdownMenuSubTrigger><DropdownMenuPortal><DropdownMenuSubContent><DropdownMenuLabel>Notification Types</DropdownMenuLabel><DropdownMenuCheckboxItem checked>Push Notifications</DropdownMenuCheckboxItem><DropdownMenuCheckboxItem checked>Email Notifications</DropdownMenuCheckboxItem></DropdownMenuSubContent></DropdownMenuPortal></DropdownMenuSub><DropdownMenuSeparator /><DropdownMenuItem>Privacy &amp; Security</DropdownMenuItem></DropdownMenuSubContent></DropdownMenuPortal></DropdownMenuSub></DropdownMenuGroup>
        <DropdownMenuSeparator /><DropdownMenuItem>Help &amp; Support</DropdownMenuItem><DropdownMenuItem>Documentation</DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem variant="destructive"><Icon icon={LogOutIcon} />Sign Out<DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut></DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
