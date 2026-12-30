import { $state } from 'fict'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { FrameIcon, InboxIcon, LifeBuoyIcon, MapIcon, PieChartIcon, SendIcon } from '@/lib/example-icons'

const projects = [
  { name: 'Design Engineering', icon: () => <FrameIcon /> },
  { name: 'Sales & Marketing', icon: () => <PieChartIcon /> },
  { name: 'Travel', icon: () => <MapIcon /> },
  { name: 'Support', icon: () => <LifeBuoyIcon /> },
  { name: 'Feedback', icon: () => <SendIcon /> },
]

export default function SidebarMenuExample() {
  let active = $state('Design Engineering')
  let mobile = $state(false)
  function choose(page: string) {
    active = page
    mobile = false
  }
  return (
    <SidebarProvider
      class="min-h-0 overflow-hidden rounded-xl border"
      cookieName={false}
      openMobile={mobile}
      onOpenMobileChange={value => {
        mobile = value
      }}
    >
      <Sidebar position="sticky" class="h-80">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Projects</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {projects.map(project => (
                  <SidebarMenuItem key={project.name}>
                    <SidebarMenuButton
                      tooltip={project.name}
                      isActive={active === project.name}
                      onClick={() => choose(project.name)}
                    >
                      {project.icon()}
                      <span class="group-data-[collapsible=icon]:sr-only">{project.name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Inbox" isActive={active === 'Inbox'} onClick={() => choose('Inbox')}>
                    <InboxIcon class="size-4 shrink-0" />
                    <span class="group-data-[collapsible=icon]:sr-only">Inbox</span>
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
          <span class="truncate text-sm font-medium" aria-live="polite">
            {active}
          </span>
        </header>
        <div class="m-3 flex-1 rounded-lg bg-muted/40" />
      </SidebarInset>
    </SidebarProvider>
  )
}
