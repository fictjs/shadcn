import { FileTextIcon, FolderIcon, FrameIcon, HomeIcon, InboxIcon } from '@/lib/example-icons'
import { $state } from 'fict'
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'

export default function SidebarGroupExample() {
  let active = $state('Overview')
  let mobile = $state(false)
  function choose(page: string) {
    active = page
    mobile = false
  }
  return (
    <SidebarProvider class="min-h-0 overflow-hidden rounded-xl border" cookieName={false} openMobile={mobile} onOpenMobileChange={value => { mobile = value }}>
      <Sidebar position="sticky" class="h-80">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Overview" isActive={active === 'Overview'} onClick={() => choose('Overview')}>
                    <HomeIcon class="size-4 shrink-0" />
                    <span class="group-data-[collapsible=icon]:sr-only">Overview</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Inbox" isActive={active === 'Inbox'} onClick={() => choose('Inbox')}>
                    <InboxIcon class="size-4 shrink-0" />
                    <span class="group-data-[collapsible=icon]:sr-only">Inbox</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Documents" isActive={active === 'Documents'} onClick={() => choose('Documents')}>
                    <FileTextIcon class="size-4 shrink-0" />
                    <span class="group-data-[collapsible=icon]:sr-only">Documents</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Projects</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Launch" isActive={active === 'Launch'} onClick={() => choose('Launch')}>
                    <FolderIcon class="size-4 shrink-0" />
                    <span class="group-data-[collapsible=icon]:sr-only">Launch</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Research" isActive={active === 'Research'} onClick={() => choose('Research')}>
                    <FrameIcon class="size-4 shrink-0" />
                    <span class="group-data-[collapsible=icon]:sr-only">Research</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Travel" isActive={active === 'Travel'} onClick={() => choose('Travel')}>
                    <InboxIcon class="size-4 shrink-0" />
                    <span class="group-data-[collapsible=icon]:sr-only">Travel</span>
                  </SidebarMenuButton>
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
        <div class="m-3 flex-1 rounded-lg bg-muted/40" />
      </SidebarInset>
    </SidebarProvider>
  )
}
