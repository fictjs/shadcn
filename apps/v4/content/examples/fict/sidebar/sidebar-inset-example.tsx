import { $state } from 'fict'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarInset, SidebarMenu, SidebarMenuAction, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarProvider, SidebarRail, SidebarTrigger } from '@/components/ui/sidebar'
import {
  ChartLineIcon, ChevronRightIcon, ExampleFileIcon, ExampleHomeIcon, LifeBuoy,
  Send, Settings2Icon, ShoppingBagIcon, ShoppingCartIcon, UserIcon,
} from '@/lib/example-icons'

const sections = [
  { title: 'Dashboard', icon: () => <ExampleHomeIcon />, pages: ['Overview', 'Analytics'] },
  { title: 'Analytics', icon: () => <ChartLineIcon />, pages: ['Reports', 'Metrics'] },
  { title: 'Orders', icon: () => <ShoppingBagIcon />, pages: ['All Orders', 'Pending', 'Completed'] },
  { title: 'Products', icon: () => <ShoppingCartIcon />, pages: ['All Products', 'Categories'] },
  { title: 'Invoices', icon: () => <ExampleFileIcon /> },
  { title: 'Customers', icon: () => <UserIcon /> },
  { title: 'Settings', icon: () => <Settings2Icon />, pages: ['General', 'Appearance'] },
]
const links = [
  { title: 'Support', icon: () => <LifeBuoy /> },
  { title: 'Feedback', icon: () => <Send /> },
]

export default function SidebarInsetExampleExample() {
  let active = $state('Overview')
  let mobile = $state(false)
  function choose(page: string) {
    active = page
    mobile = false
  }
  return (
    <SidebarProvider class="min-h-0 overflow-hidden rounded-xl border" cookieName={false} openMobile={mobile} onOpenMobileChange={value => { mobile = value }}>
      <Sidebar position="sticky" class="h-[32rem]" variant="inset">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Dashboard</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {sections.map(section => (
                  <SidebarMenuItem key={section.title}>
                    <Collapsible defaultOpen={section.title === 'Dashboard'}>
                      <SidebarMenuButton isActive={active === section.title} onClick={() => choose(section.title)}>
                        {section.icon()}
                        <span>{section.title}</span>
                      </SidebarMenuButton>
                      {section.pages && (
                        <>
                          <CollapsibleTrigger asChild>
                            <SidebarMenuAction aria-label={'Toggle ' + section.title} class="transition-transform aria-expanded:rotate-90">
                              <ChevronRightIcon class="rtl:-scale-x-100" />
                            </SidebarMenuAction>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <SidebarMenuSub>
                              {section.pages.map(page => (
                                <SidebarMenuSubItem key={page}>
                                  <SidebarMenuSubButton asChild isActive={active === page}>
                                    <button type="button" onClick={() => choose(page)}>{page}</button>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              ))}
                            </SidebarMenuSub>
                          </CollapsibleContent>
                        </>
                      )}
                    </Collapsible>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup class="mt-auto">
            <SidebarGroupContent>
              <SidebarMenu>
                {links.map(link => (
                  <SidebarMenuItem key={link.title}>
                    <SidebarMenuButton size="sm" isActive={active === link.title} onClick={() => choose(link.title)}>
                      {link.icon()}
                      <span>{link.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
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
