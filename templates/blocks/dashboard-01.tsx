import { createSignal } from 'fict/advanced'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger,
} from '@/components/ui/sidebar'
import { Toaster } from '@/components/ui/sonner'
import { Analytics } from './dashboard-01-analytics'
import { Reports } from './dashboard-01-reports'

export function Dashboard01Block() {
  const section = createSignal('Dashboard')
  const mobile = createSignal(false)
  return (
    <SidebarProvider openMobile={mobile} onOpenMobileChange={value => mobile(value)}>
      <Sidebar position="sticky" variant="inset">
        <SidebarHeader class="p-5 text-lg font-semibold tracking-tight">Orbit Studio</SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarMenu>
              {['Dashboard', 'Analytics', 'Reports'].map(name => (
                <SidebarMenuItem key={name}>
                  <SidebarMenuButton isActive={section() === name} onClick={() => { section(name); mobile(false) }}>
                    {name}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter class="p-4 text-sm">Taylor Chen</SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header class="flex h-14 items-center gap-3 border-b px-4"><SidebarTrigger /><h1>{section()}</h1></header>
        <div class="@container/main grid min-w-0 grid-cols-1 gap-6 p-4 lg:p-6">
          <div hidden={section() === 'Reports'} class="min-w-0"><Analytics /></div>
          <div hidden={section() === 'Analytics'} class="min-w-0"><Toaster position="top-center" class="z-40" duration={2200} limit={1}><Reports /></Toaster></div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
