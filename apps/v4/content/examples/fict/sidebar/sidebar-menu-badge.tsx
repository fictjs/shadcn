import { FolderIcon, InboxIcon } from '@/lib/example-icons'
import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'

export default function SidebarMenuBadgeExample() {
  let active = $state('Inbox')
  let mobile = $state(false)
  function choose(page: string) {
    active = page
    mobile = false
  }
  let unread = $state(12)
  return (
    <SidebarProvider class="min-h-0 overflow-hidden rounded-xl border" cookieName={false} openMobile={mobile} onOpenMobileChange={value => { mobile = value }}>
      <Sidebar position="sticky" class="h-80">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Mail</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Inbox" isActive={active === 'Inbox'} onClick={() => choose('Inbox')}>
                    <InboxIcon class="size-4 shrink-0" />
                    <span class="group-data-[collapsible=icon]:sr-only">Inbox</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>{unread}</SidebarMenuBadge>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Archive" isActive={active === 'Archive'} onClick={() => choose('Archive')}>
                    <FolderIcon class="size-4 shrink-0" />
                    <span class="group-data-[collapsible=icon]:sr-only">Archive</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>5</SidebarMenuBadge>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset class="min-h-80">
        <header class="flex min-h-12 items-center gap-3 border-b px-3">
          <SidebarTrigger />
          <span class="truncate text-sm font-medium" aria-live="polite">{active}</span>
        </header>
        <Button size="sm" class="m-3 w-fit" variant="outline" disabled={!unread} onClick={() => { unread = 0 }}>Mark all read</Button>
      </SidebarInset>
    </SidebarProvider>
  )
}
