import { createSignal } from 'fict/advanced'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger,
} from '@/components/ui/sidebar'
import { Toaster, toast } from '@/components/ui/sonner'
import {
  ChartBarIcon, CircleHelpIcon, CirclePlusIcon, CommandIcon, DatabaseIcon, FileChartColumnIcon, FileIcon,
  FolderIcon, LayoutDashboardIcon, ListIcon, MailIcon, SearchIcon, Settings2Icon, UsersIcon,
} from '@/lib/example-icons'
import { Analytics } from './dashboard-01-analytics'
import { Reports, type ReportControls } from './dashboard-01-reports'

const workspace = [
  { title: 'Dashboard', icon: LayoutDashboardIcon },
  { title: 'Lifecycle', icon: ListIcon, view: 'past-performance' },
  { title: 'Analytics', icon: ChartBarIcon },
  { title: 'Projects', icon: FolderIcon, view: 'focus-documents' },
  { title: 'Team', icon: UsersIcon, view: 'key-personnel' },
] as const

const documents = [
  { title: 'Data Library', icon: DatabaseIcon },
  { title: 'Reports', icon: FileChartColumnIcon },
  { title: 'Word Assistant', icon: FileIcon },
] as const

type Section = (typeof workspace)[number] | (typeof documents)[number]

export function Dashboard01Block(props: { onAction?: (action: string) => void }) {
  const section = createSignal('Dashboard')
  const mobile = createSignal(false)
  let reports: ReportControls | undefined
  function connect(controls: ReportControls | undefined) {
    reports = controls
  }
  function action(name: string) {
    mobile(false)
    if (props.onAction) props.onAction(name)
    else toast.info(name, { description: 'This service is unavailable in the local example.' })
  }
  function navigate(item: Section) {
    if (item.title === 'Word Assistant') return action(item.title)
    section(item.title)
    mobile(false)
    if (item.title !== 'Analytics') reports?.show('view' in item ? item.view : 'outline')
  }
  function reportAction(name: 'add' | 'search' | 'columns') {
    mobile(false)
    if (section() === 'Analytics') section('Reports')
    reports?.[name]()
  }
  return (
    <SidebarProvider openMobile={mobile} onOpenMobileChange={value => mobile(value)}
      style={{ '--sidebar-width': '18rem', '--header-height': '3rem' }}>
      <Sidebar position="sticky" variant="inset" collapsible="offcanvas">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => navigate(workspace[0])}>
                <CommandIcon class="size-5" /><span class="text-base font-semibold">Acme Inc.</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent aria-label="Workspace">
          <SidebarGroup>
            <SidebarGroupContent class="flex flex-col gap-2">
              <SidebarMenu>
                <SidebarMenuItem class="flex items-center gap-2">
                  <SidebarMenuButton tooltip="Quick Create" class="min-w-8 bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                    onClick={() => reportAction('add')}>
                    <CirclePlusIcon class="size-4" /><span>Quick Create</span>
                  </SidebarMenuButton>
                  <Button size="icon-sm" variant="outline" aria-label="Inbox" onClick={() => action('Inbox')}><MailIcon class="size-4" /></Button>
                </SidebarMenuItem>
              </SidebarMenu>
              <SidebarMenu>
                {workspace.map(item => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton tooltip={item.title} isActive={section() === item.title} onClick={() => navigate(item)}>
                      <item.icon class="size-4" /><span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Documents</SidebarGroupLabel>
            <SidebarMenu>
              {documents.map(item => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton isActive={section() === item.title} onClick={() => navigate(item)}>
                    <item.icon class="size-4" /><span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup class="mt-auto">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => reportAction('columns')}><Settings2Icon class="size-4" />Settings</SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => {
                  mobile(false)
                  toast.info('Reorder sections', { description: 'Press Space on a handle, move with the arrow keys and press Space to drop.' })
                }}><CircleHelpIcon class="size-4" />Get Help</SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => reportAction('search')}><SearchIcon class="size-4" />Search</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter class="p-4 text-sm">shadcn</SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header class="flex h-(--header-height) items-center gap-2 border-b px-4 lg:px-6">
          <SidebarTrigger /><Separator orientation="vertical" class="mx-2 h-4" />
          <h1 class="text-base font-medium">{section() === 'Dashboard' ? 'Documents' : section()}</h1>
        </header>
        <div class="@container/main grid min-w-0 grid-cols-1 gap-6 p-4 lg:p-6">
          <div hidden={section() !== 'Dashboard' && section() !== 'Analytics'} class="min-w-0"><Analytics /></div>
          <div hidden={section() === 'Analytics'} class="min-w-0">
            <Toaster position="top-center" class="z-40" duration={2200} limit={1}><Reports onReady={connect} /></Toaster>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
