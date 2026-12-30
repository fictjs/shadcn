import { createSignal } from 'fict/advanced'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupAction, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarInput, SidebarInset, SidebarMenu, SidebarMenuAction, SidebarMenuBadge, SidebarMenuButton,
  SidebarMenuItem, SidebarMenuSkeleton, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarProvider,
  SidebarRail, SidebarSeparator, SidebarTrigger, useSidebar,
} from '@/components/ui/sidebar'

function Dashboard() {
  const state = useSidebar()
  return (
    <>
      <Sidebar collapsible="icon" side="right" variant="inset"
        ref={node => { if (node) node.dataset.refHost = node.localName }}>
        <SidebarHeader><SidebarInput aria-label="Search projects" /></SidebarHeader>
        <SidebarSeparator />
        <SidebarContent aria-label="Workspace">
          <SidebarGroup>
            <SidebarGroupLabel>Projects</SidebarGroupLabel>
            <SidebarGroupAction aria-label="New project">+</SidebarGroupAction>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive tooltip="Inbox"><a href="#inbox">Inbox</a></SidebarMenuButton>
                  <SidebarMenuBadge>3</SidebarMenuBadge>
                  <SidebarMenuAction showOnHover aria-label="More options">…</SidebarMenuAction>
                  <SidebarMenuSub>
                    <SidebarMenuSubItem><SidebarMenuSubButton href="#unread">Unread</SidebarMenuSubButton></SidebarMenuSubItem>
                  </SidebarMenuSub>
                </SidebarMenuItem>
                <SidebarMenuItem><SidebarMenuButton tooltip="New message">Compose</SidebarMenuButton></SidebarMenuItem>
                <SidebarMenuItem><SidebarMenuSkeleton showIcon /></SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>Preferences</SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
        <output>{state.state}/{state.isMobile ? 'mobile' : 'desktop'}/{state.openMobile ? 'open' : 'closed'}</output>
      </SidebarInset>
    </>
  )
}

export default function SidebarFixture() {
  const expanded = createSignal(true)
  const frozen = createSignal(false)
  return (
    <div>
      <SidebarMenuButton tooltip="Always expanded">Standalone</SidebarMenuButton>
      <button type="button" onClick={() => frozen(!frozen())}>Lock</button>
      <SidebarProvider open={expanded} onOpenChange={next => { if (!frozen()) expanded(next) }}>
        <Dashboard />
      </SidebarProvider>
    </div>
  )
}
