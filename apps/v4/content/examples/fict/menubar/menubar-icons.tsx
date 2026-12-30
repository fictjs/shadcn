import { CircleHelp, File, Folder, Save, Settings, Trash2 } from 'lucide'
import { Icon as LucideIcon } from '@/components/ui/icon'
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarShortcut, MenubarTrigger } from '@/components/ui/menubar'

const icons = { File, Folder, Save, Settings, Help: CircleHelp, Trash: Trash2 }

function Icon(props: { name: keyof typeof icons }) {
  return <LucideIcon icon={icons[props.name]} size={16} />
}

export default function MenubarIconsExample() {
  return (
    <Menubar class="w-72"><MenubarMenu><MenubarTrigger>File</MenubarTrigger><MenubarContent><MenubarItem><Icon name="File" />New File <MenubarShortcut>⌘N</MenubarShortcut></MenubarItem><MenubarItem><Icon name="Folder" />Open Folder</MenubarItem><MenubarSeparator /><MenubarItem><Icon name="Save" />Save <MenubarShortcut>⌘S</MenubarShortcut></MenubarItem></MenubarContent></MenubarMenu><MenubarMenu><MenubarTrigger>More</MenubarTrigger><MenubarContent><MenubarItem><Icon name="Settings" />Settings</MenubarItem><MenubarItem><Icon name="Help" />Help</MenubarItem><MenubarSeparator /><MenubarItem variant="destructive"><Icon name="Trash" />Delete</MenubarItem></MenubarContent></MenubarMenu></Menubar>
  )
}
