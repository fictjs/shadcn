import { $state } from 'fict'
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'

export default function SidebarHeaderExample() {
  let active = $state('Overview')
  let mobile = $state(false)
  function choose(page: string) {
    active = page
    mobile = false
  }
  let team = $state('North Studio')
  function changeTeam(name: string) { team = name }
  return (
    <SidebarProvider class="min-h-0 overflow-hidden rounded-xl border" cookieName={false} openMobile={mobile} onOpenMobileChange={value => { mobile = value }}>
      <Sidebar position="sticky" class="h-80">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton aria-label="Change workspace" size="lg">
                    <span aria-hidden="true">◆</span>
                    <span>{team}</span>
                    <span class="ms-auto" aria-hidden="true">⌄</span>
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
                  <DropdownMenuRadioGroup value={team} onValueChange={changeTeam}>
                    <DropdownMenuRadioItem value="North Studio">North Studio</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="Design Lab">Design Lab</DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Overview" isActive={active === 'Overview'} onClick={() => choose('Overview')}>
                    <svg aria-hidden="true" class="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 10l9-7 9 7v10H3z" /></svg>
                    <span class="group-data-[collapsible=icon]:sr-only">Overview</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Inbox" isActive={active === 'Inbox'} onClick={() => choose('Inbox')}>
                    <svg aria-hidden="true" class="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 5h18v14H3z M3 6l9 7 9-7" /></svg>
                    <span class="group-data-[collapsible=icon]:sr-only">Inbox</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Documents" isActive={active === 'Documents'} onClick={() => choose('Documents')}>
                    <svg aria-hidden="true" class="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 4h16v16H4z M8 8h8 M8 12h6 M8 16h4" /></svg>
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
        <div class="m-3 flex-1 rounded-lg bg-muted/40" />
      </SidebarInset>
    </SidebarProvider>
  )
}
