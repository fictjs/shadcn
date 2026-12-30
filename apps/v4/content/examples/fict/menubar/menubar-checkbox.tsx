import { $state } from 'fict'
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from '@/components/ui/menubar'

export default function MenubarCheckboxExample() {
  let bookmarks = $state(false)
  let urls = $state(true)
  let strike = $state(true)
  let code = $state(false)
  let superscript = $state(false)
  return (
    <Menubar class="w-72">
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent class="w-64">
          <MenubarCheckboxItem
            checked={bookmarks}
            onCheckedChange={value => {
              bookmarks = value === true
            }}
          >
            Always Show Bookmarks Bar
          </MenubarCheckboxItem>
          <MenubarCheckboxItem
            checked={urls}
            onCheckedChange={value => {
              urls = value === true
            }}
          >
            Always Show Full URLs
          </MenubarCheckboxItem>
          <MenubarSeparator />
          <MenubarItem inset>
            Reload <MenubarShortcut>⌘R</MenubarShortcut>
          </MenubarItem>
          <MenubarItem disabled inset>
            Force Reload <MenubarShortcut>⇧⌘R</MenubarShortcut>
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Format</MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem
            checked={strike}
            onCheckedChange={value => {
              strike = value === true
            }}
          >
            Strikethrough
          </MenubarCheckboxItem>
          <MenubarCheckboxItem
            checked={code}
            onCheckedChange={value => {
              code = value === true
            }}
          >
            Code
          </MenubarCheckboxItem>
          <MenubarCheckboxItem
            checked={superscript}
            onCheckedChange={value => {
              superscript = value === true
            }}
          >
            Superscript
          </MenubarCheckboxItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}
