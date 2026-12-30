import { Toaster, toast } from '@/components/ui/sonner'
import { $state } from 'fict'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { FrameIcon, MapIcon, PieChartIcon, PlusIcon } from '@/lib/example-icons'

export default function SidebarGroupActionExample() {
  let active = $state('Overview')
  let mobile = $state(false)
  function choose(page: string) {
    active = page
    mobile = false
  }
  let added = $state(false)
  function add() {
    added = true
    choose('New project')
    toast.success('Project added')
  }
  return (
    <Toaster position="bottom-left">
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
              <SidebarGroupAction aria-label="Add project" disabled={added} onClick={add}>
                <PlusIcon />
              </SidebarGroupAction>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      tooltip="Design Engineering"
                      isActive={active === 'Design Engineering'}
                      onClick={() => choose('Design Engineering')}
                    >
                      <FrameIcon class="size-4 shrink-0" />
                      <span class="group-data-[collapsible=icon]:sr-only">Design Engineering</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      tooltip="Sales & Marketing"
                      isActive={active === 'Sales & Marketing'}
                      onClick={() => choose('Sales & Marketing')}
                    >
                      <PieChartIcon class="size-4 shrink-0" />
                      <span class="group-data-[collapsible=icon]:sr-only">Sales & Marketing</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Travel" isActive={active === 'Travel'} onClick={() => choose('Travel')}>
                      <MapIcon class="size-4 shrink-0" />
                      <span class="group-data-[collapsible=icon]:sr-only">Travel</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  {added && (
                    <SidebarMenuItem>
                      <SidebarMenuButton isActive={active === 'New project'} onClick={() => choose('New project')}>
                        New project
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}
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
    </Toaster>
  )
}
