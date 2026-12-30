import { FileTextIcon, HomeIcon, InboxIcon } from '@/lib/example-icons'
import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'

export default function SidebarControlledExample() {
  let active = $state('Overview')
  let mobile = $state(false)
  function choose(page: string) {
    active = page
    mobile = false
  }
  let open = $state(true)
  function setOpen(value: boolean) { open = value }
  return (
    <SidebarProvider class="min-h-0 overflow-hidden rounded-xl border" cookieName={false} openMobile={mobile} onOpenMobileChange={value => { mobile = value }} open={open} onOpenChange={setOpen}>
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
        </SidebarContent>
      </Sidebar>
      <SidebarInset class="min-h-80">
        <header class="flex min-h-12 items-center gap-3 border-b px-3">
          <SidebarTrigger />
          <span class="truncate text-sm font-medium" aria-live="polite">{active}</span>
        </header>
        <Button size="sm" class="m-3 w-fit" variant="outline" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Hide navigation' : 'Show navigation'}
        </Button>
      </SidebarInset>
    </SidebarProvider>
  )
}
