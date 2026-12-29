import { $state } from 'fict'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarInset, SidebarMenu, SidebarMenuAction, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarProvider, SidebarRail, SidebarTrigger } from '@/components/ui/sidebar'

export default function SidebarInsetExampleExample() {
  let active = $state('Overview')
  let mobile = $state(false)
  function choose(page: string) {
    active = page
    mobile = false
  }
  return (
    <SidebarProvider class="min-h-0 overflow-hidden rounded-xl border" cookieName={false} openMobile={mobile} onOpenMobileChange={value => { mobile = value }}>
      <Sidebar position="sticky" class="h-80" variant="inset">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Studio</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <Collapsible defaultOpen>
                    <SidebarMenuButton tooltip="Workspace" isActive={active === 'Workspace'} onClick={() => choose('Workspace')}>
                        <svg aria-hidden="true" class="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 8h18v12H3z M3 8V4h6l3 4" /></svg>
                        <span class="group-data-[collapsible=icon]:sr-only">Workspace</span>
                      </SidebarMenuButton>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuAction aria-label="Toggle Workspace" class="aria-expanded:rotate-90">›</SidebarMenuAction>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton asChild isActive={active === 'Overview'}>
                              <button type="button" onClick={() => choose('Overview')}>Overview</button>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton asChild isActive={active === 'Members'}>
                              <button type="button" onClick={() => choose('Members')}>Members</button>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        </SidebarMenuSub>
                    </CollapsibleContent>
                  </Collapsible>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <Collapsible>
                    <SidebarMenuButton tooltip="Settings" isActive={active === 'Settings'} onClick={() => choose('Settings')}>
                        <svg aria-hidden="true" class="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 8h18v12H3z M3 8V4h6l3 4" /></svg>
                        <span class="group-data-[collapsible=icon]:sr-only">Settings</span>
                      </SidebarMenuButton>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuAction aria-label="Toggle Settings" class="aria-expanded:rotate-90">›</SidebarMenuAction>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton asChild isActive={active === 'General'}>
                              <button type="button" onClick={() => choose('General')}>General</button>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton asChild isActive={active === 'Appearance'}>
                              <button type="button" onClick={() => choose('Appearance')}>Appearance</button>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        </SidebarMenuSub>
                    </CollapsibleContent>
                  </Collapsible>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarRail />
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
