import { createSignal } from 'fict/advanced'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuAction, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger,
} from '@/components/ui/sidebar'
import { Toaster, toast } from '@/components/ui/sonner'
import {
  BellIcon, CircleUserRoundIcon, CreditCardIcon, EllipsisVerticalIcon, LogOutIcon,
  ChartBarIcon, CircleHelpIcon, CirclePlusIcon, CommandIcon, DatabaseIcon, FileChartColumnIcon, FileIcon,
  FolderIcon, LayoutDashboardIcon, ListIcon, MailIcon, MoreHorizontalIcon, SearchIcon, Settings2Icon, ShareIcon, Trash2Icon, UsersIcon,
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

function Profile(props: { image?: string }) {
  return (
    <>
      <Avatar class="size-8 rounded-lg grayscale">
        {props.image && <AvatarImage src={props.image} class="rounded-lg" alt="" />}
        <AvatarFallback class="rounded-lg">CN</AvatarFallback>
      </Avatar>
      <span class="grid min-w-0 flex-1 text-start text-sm leading-tight">
        <span class="truncate font-medium">shadcn</span>
        <span class="truncate text-xs text-muted-foreground">m@example.com</span>
      </span>
    </>
  )
}

type Section = (typeof workspace)[number] | (typeof documents)[number]

export function Dashboard01Block(props: { avatar?: string; onAction?: (action: string, document?: string) => void }) {
  const section = createSignal('Dashboard')
  const mobile = createSignal(false)
  const hidden = createSignal<string[]>([])
  const shortcuts = () => documents.filter(item => !hidden().includes(item.title))
  let more: HTMLButtonElement | null = null
  function showShortcut(title: string, visible: boolean) {
    hidden(visible ? hidden().filter(name => name !== title) : [...hidden(), title])
  }
  function removeShortcut(title: string) {
    showShortcut(title, false)
    toast.info('Removed ' + title + ' from the sidebar', {
      action: { label: 'Undo', onClick: () => showShortcut(title, true) },
    })
    requestAnimationFrame(() => more?.focus())
  }
  let reports: ReportControls | undefined
  function connect(controls: ReportControls | undefined) {
    reports = controls
  }
  function action(name: string, document?: string) {
    mobile(false)
    if (props.onAction) props.onAction(name, document)
    else toast.info(document ? name + ' ' + document : name, { description: 'This service is unavailable in the local example.' })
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
              {shortcuts().map(item => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton isActive={section() === item.title} onClick={() => navigate(item)}>
                    <item.icon class="size-4" /><span>{item.title}</span>
                  </SidebarMenuButton>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <SidebarMenuAction showOnHover aria-label={'More for ' + item.title}>
                        <MoreHorizontalIcon class="size-4" />
                      </SidebarMenuAction>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent side={mobile() ? 'bottom' : 'right'} align={mobile() ? 'end' : 'start'} class="w-36">
                      <DropdownMenuItem onSelect={() => navigate(item)}><FolderIcon class="size-4" />Open</DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => action('Share', item.title)}><ShareIcon class="size-4" />Share</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onSelect={() => removeShortcut(item.title)}>
                        <Trash2Icon class="size-4" />Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </SidebarMenuItem>
              ))}
              <SidebarMenuItem>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <SidebarMenuButton ref={node => { more = node }} class="text-sidebar-foreground/70">
                      <MoreHorizontalIcon class="size-4" /><span>More</span>
                    </SidebarMenuButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side={mobile() ? 'bottom' : 'right'} align="end" aria-label="Document shortcuts">
                    {documents.map(item => (
                      <DropdownMenuCheckboxItem key={item.title} checked={!hidden().includes(item.title)}
                        onCheckedChange={value => showShortcut(item.title, value === true)}>{item.title}</DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </SidebarMenuItem>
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
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton size="lg" aria-label="Account menu" class="data-[state=open]:bg-sidebar-accent">
                    <Profile image={props.avatar} />
                    <EllipsisVerticalIcon class="ms-auto size-4" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent side={mobile() ? 'bottom' : 'right'} align="end" class="min-w-56 rounded-lg">
                  <DropdownMenuLabel class="flex items-center gap-2">
                    <Profile image={props.avatar} />
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => action('Account')}><CircleUserRoundIcon class="size-4" />Account</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => action('Billing')}><CreditCardIcon class="size-4" />Billing</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => action('Notifications')}><BellIcon class="size-4" />Notifications</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => action('Log out')}><LogOutIcon class="size-4" />Log out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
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
