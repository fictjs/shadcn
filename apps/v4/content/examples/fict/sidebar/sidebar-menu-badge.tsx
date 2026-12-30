import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { FrameIcon, LifeBuoyIcon, MapIcon, PieChartIcon, SendIcon } from '@/lib/example-icons'

const projects = [
  { name: 'Design Engineering', icon: () => <FrameIcon />, unread: 24 },
  { name: 'Sales & Marketing', icon: () => <PieChartIcon />, unread: 12 },
  { name: 'Travel', icon: () => <MapIcon />, unread: 3 },
  { name: 'Support', icon: () => <LifeBuoyIcon />, unread: 21 },
  { name: 'Feedback', icon: () => <SendIcon />, unread: 8 },
]

export default function SidebarMenuBadgeExample() {
  let active = $state('Design Engineering')
  let mobile = $state(false)
  function choose(page: string) {
    active = page
    mobile = false
  }
  let allRead = $state(false)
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
                    <SidebarMenuBadge>{allRead ? 0 : project.unread}</SidebarMenuBadge>
                  </SidebarMenuItem>
                ))}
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
        <Button
          size="sm"
          class="m-3 w-fit"
          variant="outline"
          disabled={allRead}
          onClick={() => {
            allRead = true
          }}
        >
          Mark all read
        </Button>
      </SidebarInset>
    </SidebarProvider>
  )
}
