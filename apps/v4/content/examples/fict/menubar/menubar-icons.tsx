import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarShortcut, MenubarTrigger } from '@/components/ui/menubar'
import {
  HelpCircleIcon,
  FileIcon,
  FolderIcon,
  SaveIcon,
  SettingsIcon,
  TrashIcon,
} from '@/lib/example-icons'

export default function MenubarIconsExample() {
  return (
    <Menubar class="w-72">
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem><FileIcon size={16} />New File <MenubarShortcut>⌘N</MenubarShortcut></MenubarItem>
          <MenubarItem><FolderIcon size={16} />Open Folder</MenubarItem>
          <MenubarSeparator />
          <MenubarItem><SaveIcon size={16} />Save <MenubarShortcut>⌘S</MenubarShortcut></MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>More</MenubarTrigger>
        <MenubarContent>
          <MenubarItem><SettingsIcon size={16} />Settings</MenubarItem>
          <MenubarItem><HelpCircleIcon size={16} />Help</MenubarItem>
          <MenubarSeparator />
          <MenubarItem variant="destructive"><TrashIcon size={16} />Delete</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}
