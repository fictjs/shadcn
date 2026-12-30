import { GalleryVerticalEndIcon, InboxIcon } from '@/lib/example-icons'
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset,
  SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger,
} from '@/components/ui/sidebar'

export default function SidebarResponsiveExample() {
  return (
    <SidebarProvider class="min-h-0 overflow-hidden rounded-xl border" cookieName={false}>
      <Sidebar position="sticky" class="h-72" collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip="Workbench">
                <GalleryVerticalEndIcon /><strong>Workbench</strong>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Projects</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive tooltip="Inbox" asChild>
                    <a href="#inbox"><InboxIcon /><span>Inbox</span></a>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>8</SidebarMenuBadge>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarRail />
      </Sidebar>
      <SidebarInset class="gap-4 p-4">
        <SidebarTrigger />
        <h3 class="font-medium" id="inbox">Inbox</h3>
        <p class="text-sm text-muted-foreground">Toggle the sidebar with Ctrl+B or ⌘B.</p>
      </SidebarInset>
    </SidebarProvider>
  )
}
