import { $async, Suspense, $state } from 'fict'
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
  SidebarMenuSkeleton,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { FrameIcon, LifeBuoyIcon, MapIcon, PieChartIcon, SendIcon } from '@/lib/example-icons'

function ProjectIcon(props: { name: string }) {
  if (props.name === 'Sales & Marketing') return <PieChartIcon />
  if (props.name === 'Travel') return <MapIcon />
  if (props.name === 'Support') return <LifeBuoyIcon />
  if (props.name === 'Feedback') return <SendIcon />
  return <FrameIcon />
}

// The reference uses a React Server Component. This Fict example uses the
// request-owned async graph with the same Suspense fallback on the server.
function loadProjects(signal: AbortSignal): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', cancel)
      resolve(['Design Engineering', 'Sales & Marketing', 'Travel', 'Support', 'Feedback'])
    }, 650)
    function cancel() {
      clearTimeout(timer)
      reject(signal.reason)
    }
    if (signal.aborted) cancel()
    else signal.addEventListener('abort', cancel, { once: true })
  })
}

function ProjectSkeleton() {
  return (
    <SidebarMenu aria-label="Loading projects" aria-busy="true">
      {[0, 1, 2, 3, 4].map(id => (
        <SidebarMenuItem key={id}>
          <SidebarMenuSkeleton showIcon />
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  )
}

export default function SidebarRscExample() {
  let active = $state('Projects')
  let mobile = $state(false)
  function choose(page: string) {
    active = page
    mobile = false
  }
  const projects = $async(context => loadProjects(context.signal))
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
              <Suspense fallback={<ProjectSkeleton />}>
                <SidebarMenu aria-label="Loaded projects">
                  {projects.map(project => (
                    <SidebarMenuItem key={project}>
                      <SidebarMenuButton isActive={active === project} onClick={() => choose(project)}>
                        <ProjectIcon name={project} />
                        <span>{project}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </Suspense>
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
