import { createSignal } from 'fict/advanced'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import {
  SidebarProvider, SidebarGroup, SidebarGroupAction, SidebarGroupLabel, SidebarMenu,
  SidebarMenuAction, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton,
  SidebarMenuSubItem, SidebarTrigger,
} from '@/components/ui/sidebar'

export default function SidebarTargets() {
  const page = createSignal('history')
  return (
    <SidebarProvider>
      <div class="w-64 p-4">
        <SidebarTrigger />
        <SidebarGroup>
          <SidebarGroupLabel render={<h2 />}>Workspace</SidebarGroupLabel>
          <SidebarGroupAction render={<a href="#add" />}>Create</SidebarGroupAction>
          <Collapsible>
            <SidebarGroupLabel elementType={CollapsibleTrigger}>Milestones</SidebarGroupLabel>
            <CollapsibleContent>Launch</CollapsibleContent>
          </Collapsible>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton href={'#' + page()} tooltip="Project history" isActive target="_self"
                onClick={event => { event.preventDefault(); page('archive') }}>History</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem><SidebarMenuButton href="#account">Account</SidebarMenuButton></SidebarMenuItem>
            <Collapsible render={<SidebarMenuItem />}>
              <CollapsibleTrigger render={<SidebarMenuButton tooltip="Open projects" />}>
                Projects
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  <SidebarMenuSubItem>
                    <SidebarMenuSubButton render={<a href="#pinned" />} isActive>Pinned</SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                </SidebarMenuSub>
              </CollapsibleContent>
            </Collapsible>
            <SidebarMenuItem>
              <SidebarMenuButton render={<a href="#team" />} size="lg">Team</SidebarMenuButton>
              <DropdownMenu>
                <DropdownMenuTrigger render={<SidebarMenuAction render={<Button variant="ghost" />} />}>
                  More
                </DropdownMenuTrigger>
                <DropdownMenuContent><DropdownMenuItem>Manage</DropdownMenuItem></DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </div>
    </SidebarProvider>
  )
}
