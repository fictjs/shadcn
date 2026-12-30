import { blockSource } from './source-template'

function indent(text: string, spaces: number) {
  return text.replace(/^(?=.)/gm, ' '.repeat(spaces))
}

// Collect only the parts used in each standalone example.
function recipe(name: string, description: string, body: string, setup = '') {
  const libraries = {
    Sidebar: 'sidebar',
    Collapsible: 'collapsible',
    DropdownMenu: 'dropdown-menu',
    Dialog: 'dialog',
    Popover: 'popover',
    Calendar: 'calendar',
    Button: 'button',
    Switch: 'switch',
    Breadcrumb: 'breadcrumb',
    NavigationMenu: 'navigation-menu',
  }
  const tags = [...new Set(Array.from(body.matchAll(/<([A-Z]\w*)/g), match => match[1]))]
  const imports: string[] = []
  for (const [prefix, module] of Object.entries(libraries)) {
    const symbols = tags.filter(tag => tag.startsWith(prefix)).sort()
    if (!symbols.length) continue
    const list = symbols.length > 5 ? '\n  ' + symbols.join(',\n  ') + ',\n' : ' ' + symbols.join(', ') + ' '
    imports.push(`import {${list}} from '@/components/ui/${module}'`)
  }
  const root = name.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join('') + 'Block'
  const mobile = body.includes('openMobile={mobile}')
  const source = `import { createSignal } from 'fict/advanced'
${imports.join('\n')}

export function ${root}() {
  const selected = createSignal('Overview')${mobile ? '\n  const mobile = createSignal(false)' : ''}
  function choose(label: string) {
    selected(label)${mobile ? '\n    mobile(false)' : ''}
  }
${setup ? indent(setup, 2) + '\n' : ''}
  return (
${indent(body, 4)}
  )
}
`
  return blockSource(name, description, source)
}

const icons = [
  'M3 10l9-7 9 7v10h-6v-6H9v6H3z',
  'M3 5h18v14H3z M3 6l9 7 9-7',
  'M5 4h14v16H5z M9 8h6 M9 12h6 M9 16h3',
  'M12 3a9 9 0 1 0 .1 0 M12 8v4l3 2',
  'M5 5h14v14H5z M5 10h14 M10 10v9',
]

function icon(index: number) {
  return `<svg aria-hidden="true" class="size-4 shrink-0" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.75" stroke-linejoin="round"><path d="${icons[index % icons.length]}" /></svg>`
}

function item(label: string, index: number, extra = '') {
  return `<SidebarMenuItem>
  <SidebarMenuButton tooltip="${label}" isActive={selected() === '${label}'} onClick={() => choose('${label}')}>
    ${icon(index)}
    <span class="group-data-[collapsible=icon]:sr-only">${label}</span>
  </SidebarMenuButton>${extra ? '\n' + indent(extra, 2) : ''}
</SidebarMenuItem>`
}

function group(title: string, items: string, action = '') {
  return `<SidebarGroup>
  <SidebarGroupLabel>${title}</SidebarGroupLabel>${action ? '\n' + indent(action, 2) : ''}
  <SidebarGroupContent>
    <SidebarMenu>
${indent(items, 6)}
    </SidebarMenu>
  </SidebarGroupContent>
</SidebarGroup>`
}

const mainGroup = group('Workspace', [item('Overview', 0), item('Inbox', 1), item('Reports', 2)].join('\n'))
const projectGroup = group('Projects', [item('Launch', 3), item('Roadmap', 4)].join('\n'))
const header = `<SidebarHeader>
  <SidebarMenu>
    <SidebarMenuItem>
      <SidebarMenuButton size="lg" onClick={() => choose('Overview')} aria-label="Studio home">
        <span class="grid size-7 shrink-0 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">S</span>
        <span class="grid text-left font-semibold group-data-[collapsible=icon]:hidden">Studio<span class="text-xs font-normal">Workspace</span></span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  </SidebarMenu>
</SidebarHeader>`
const footer = `<SidebarFooter>
  <SidebarMenu>
${indent(item('Preferences', 4), 4)}
  </SidebarMenu>
</SidebarFooter>`
const heading = '<header class="flex h-14 shrink-0 items-center gap-3 border-b px-4"><SidebarTrigger /><span class="text-sm font-medium">Studio</span></header>'
const content = `<div class="grid gap-4 p-6">
  <p class="text-sm text-muted-foreground">Workspace</p>
  <h1 aria-live="polite" class="text-2xl font-semibold tracking-tight">{selected()}</h1>
  <div class="grid gap-4 sm:grid-cols-2">
    <section class="rounded-xl border p-5">
      <h2 class="text-xs text-muted-foreground">Open tasks</h2>
      <p class="mt-2 text-3xl font-medium tabular-nums">12</p>
    </section>
    <section class="rounded-xl border p-5">
      <h2 class="text-xs text-muted-foreground">Due this week</h2>
      <p class="mt-2 text-3xl font-medium tabular-nums">4</p>
    </section>
  </div>
</div>`

type Panel = {
  props?: string
  top?: string
  bottom?: string
  provider?: string
  setup?: string
  main?: string
  extra?: string
  siteHeader?: string
}

function panel(name: string, description: string, navigation: string, options: Panel = {}) {
  const right = options.props?.includes('side="right"')
  const sidebar = `<Sidebar position="sticky"${options.props ? ' ' + options.props : ''}>
${indent(options.top ?? header, 2)}
  <SidebarContent aria-label="Workspace">
${indent(navigation, 4)}
  </SidebarContent>
${indent(options.bottom ?? footer, 2)}
  <SidebarRail />
</Sidebar>`
  const inset = `<SidebarInset>
${options.siteHeader ? '' : indent(heading, 2) + '\n'}${indent(options.main ?? content, 2)}
</SidebarInset>`
  const columns = [right ? inset : sidebar, right ? sidebar : inset, options.extra].filter(Boolean).join('\n')
  const layout = options.siteHeader
    ? `<div class="flex w-full flex-col">
${indent(options.siteHeader, 2)}
  <div class="flex flex-1">
${indent(columns, 4)}
  </div>
</div>`
    : columns
  return recipe(name, description, `<SidebarProvider openMobile={mobile} onOpenMobileChange={value => mobile(value)}${options.provider ? ' ' + options.provider : ''}>
${indent(layout, 2)}
</SidebarProvider>`, options.setup)
}

function section(label: string, links: string[]) {
  return `<SidebarGroup>
  <Collapsible defaultOpen>
    <CollapsibleTrigger class="w-full justify-between rounded-md p-2 hover:bg-sidebar-accent">
      ${label}<span aria-hidden="true">⌄</span>
    </CollapsibleTrigger>
    <CollapsibleContent>
      <SidebarMenu>
${indent(links.map((link, i) => item(link, i)).join('\n'), 8)}
      </SidebarMenu>
    </CollapsibleContent>
  </Collapsible>
</SidebarGroup>`
}

function submenu(label: string, links: string[], kind: 'static' | 'collapsible' | 'dropdown') {
  const trigger = `<SidebarMenuButton>${icon(2)} <span>${label}</span><span class="ms-auto" aria-hidden="true">⌄</span></SidebarMenuButton>`
  const list = `<SidebarMenuSub>
${links.map(link => `  <SidebarMenuSubItem>
    <SidebarMenuSubButton asChild isActive={selected() === '${link}'}>
      <button type="button" onClick={() => choose('${link}')}>${link}</button>
    </SidebarMenuSubButton>
  </SidebarMenuSubItem>`).join('\n')}
</SidebarMenuSub>`
  if (kind === 'dropdown') return `<SidebarMenuItem>
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      ${trigger}
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent align="start" side="right">
${links.map(link => `        <DropdownMenuItem onSelect={() => choose('${link}')}>${link}</DropdownMenuItem>`).join('\n')}
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenu>
</SidebarMenuItem>`
  if (kind === 'collapsible') return `<SidebarMenuItem>
  <Collapsible defaultOpen>
    <CollapsibleTrigger asChild>
      ${trigger}
    </CollapsibleTrigger>
    <CollapsibleContent>
${indent(list, 6)}
    </CollapsibleContent>
  </Collapsible>
</SidebarMenuItem>`
  return `<SidebarMenuItem>
  <SidebarMenuButton onClick={() => choose('${label}')}>${icon(2)} <span>${label}</span></SidebarMenuButton>
${indent(list, 2)}
</SidebarMenuItem>`
}

function submenus(kind: Parameters<typeof submenu>[2]) {
  return group('Workspace', [
    item('Overview', 0),
    submenu('Projects', ['Launch', 'Roadmap'], kind),
    submenu('Team', ['Members', 'Invitations'], kind),
  ].join('\n'))
}

const addProject = `<SidebarGroupAction aria-label="Add project"
  onClick={() => {
    const label = 'Project ' + (projects().length + 1)
    projects([...projects(), label])
    choose(label)
  }}>+</SidebarGroupAction>`
const projects = `{projects().map(project => (
  <SidebarMenuItem key={project}>
    <SidebarMenuButton isActive={selected() === project} onClick={() => choose(project)}>{project}</SidebarMenuButton>
  </SidebarMenuItem>
))}`
const account = `<SidebarFooter>
  <DropdownMenu>
    <DropdownMenuTrigger asChild><SidebarMenuButton>Account</SidebarMenuButton></DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem onSelect={() => choose('Profile')}>Profile</DropdownMenuItem>
      <DropdownMenuItem onSelect={() => choose('Billing')}>Billing</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</SidebarFooter>`
const pin = `<SidebarMenuAction aria-label="Pin project" aria-pressed={pinned()} onClick={() => pinned(!pinned())}>
  <span aria-hidden="true">{pinned() ? '★' : '☆'}</span>
</SidebarMenuAction>`

const switcher = `<SidebarHeader>
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <SidebarMenuButton size="lg" aria-label="Switch workspace">
        <span class="grid size-7 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">{team().slice(0, 1)}</span>
        <span class="group-data-[collapsible=icon]:hidden">{team()}</span>
      </SidebarMenuButton>
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent side="right" align="start">
        {['Studio', 'Foundry', 'Gallery'].map(name => (
          <DropdownMenuItem key={name} onSelect={() => { team(name); choose('Overview') }}>{name}</DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenu>
</SidebarHeader>`
const secondary = `<SidebarFooter>
${indent(group('Support', item('Help', 4) + '\n' + item('Feedback', 1)), 2)}
</SidebarFooter>`

const mailbox = `const folder = createSignal('Inbox')
const query = createSignal('')
const unread = createSignal(false)
const messages = [
  { folder: 'Inbox', subject: 'Launch checklist', unread: true },
  { folder: 'Inbox', subject: 'Design notes', unread: false },
  { folder: 'Drafts', subject: 'Roadmap review', unread: false },
  { folder: 'Sent', subject: 'Quarterly report', unread: false },
]
const results = () => messages.filter(row => row.folder === folder() && (!unread() || row.unread)
  && row.subject.toLowerCase().includes(query().toLowerCase()))`
const mail = `<SidebarProvider style={{ '--sidebar-width': '22rem' }} openMobile={mobile} onOpenMobileChange={value => mobile(value)}>
  <Sidebar position="sticky" collapsible="icon" class="overflow-hidden">
    <div class="flex h-full min-w-0">
      <Sidebar collapsible="none" class="w-12">
        <SidebarContent aria-label="Mail folders">
          <SidebarMenu class="px-2 py-4">
${['Inbox', 'Drafts', 'Sent'].map((name, i) => `            <SidebarMenuItem>
              <SidebarMenuButton aria-label="${name}" tooltip="${name}" isActive={folder() === '${name}'}
                onClick={() => { folder('${name}'); query(''); unread(false) }}>
                ${icon(i + 1)}
              </SidebarMenuButton>
            </SidebarMenuItem>`).join('\n')}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <Sidebar collapsible="none" class="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
        <SidebarHeader>
          <div class="flex items-center justify-between p-1 font-semibold">
            {folder()}
            <label class="flex items-center gap-2 text-xs font-normal">
              Unread <Switch size="sm" checked={unread} onCheckedChange={value => unread(value)} />
            </label>
          </div>
          <SidebarInput aria-label="Search messages" type="search" value={query()} onInput={event => query(event.currentTarget.value)} />
        </SidebarHeader>
        <SidebarContent aria-label="Messages">
          <SidebarMenu class="px-2">
            {results().map(row => (
              <SidebarMenuItem key={row.subject}>
                <SidebarMenuButton onClick={() => choose(row.subject)} isActive={selected() === row.subject}>
                  {row.subject}
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
            {!results().length && <SidebarMenuItem class="p-2 text-xs">No messages</SidebarMenuItem>}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
    </div>
  </Sidebar>
  <SidebarInset>
${indent(heading, 4)}
    <h1 class="p-6 text-xl font-medium" aria-live="polite">{selected()}</h1>
  </SidebarInset>
</SidebarProvider>`
const actions = `<div class="flex justify-end p-4">
  <Popover>
    <PopoverTrigger asChild><Button variant="outline">Page actions</Button></PopoverTrigger>
    <PopoverPortal>
      <PopoverContent align="end" class="w-56 overflow-hidden p-0">
        <Sidebar collapsible="none" class="w-full border-0 bg-transparent">
          <SidebarContent aria-label="Page actions">
${indent(group('Go to', item('Activity', 3) + '\n' + item('History', 2)), 12)}
          </SidebarContent>
        </Sidebar>
      </PopoverContent>
    </PopoverPortal>
  </Popover>
</div>`
const tree = group('Files', `<SidebarMenuItem>
  <Collapsible defaultOpen>
    <CollapsibleTrigger asChild>
      <SidebarMenuButton>${icon(4)} src</SidebarMenuButton>
    </CollapsibleTrigger>
    <CollapsibleContent class="ps-3">
      <SidebarMenu>
${indent(submenu('components', ['button.tsx', 'card.tsx'], 'collapsible'), 8)}
${indent(item('index.tsx', 2), 8)}
      </SidebarMenu>
    </CollapsibleContent>
  </Collapsible>
</SidebarMenuItem>
${item('package.json', 2)}`)

const schedules = `<SidebarGroup>
  <SidebarGroupLabel>Schedule</SidebarGroupLabel>
  <Calendar mode="single" defaultSelected={new Date()} class="mx-auto border-0 bg-transparent p-0 [--cell-size:1.875rem]"
    onSelect={day => choose(day ? day.toLocaleDateString() : 'Overview')} />
</SidebarGroup>
<SidebarSeparator />
<SidebarGroup>
  <SidebarGroupLabel>Calendars</SidebarGroupLabel>
  <SidebarGroupContent class="grid gap-3 p-2 text-sm">
    {['Personal', 'Team', 'Deadlines'].map(name => (
      <label key={name} class="flex items-center gap-2">
        <Switch size="sm" defaultChecked onCheckedChange={value => choose(name + (value ? ' shown' : ' hidden'))} /> {name}
      </label>
    ))}
  </SidebarGroupContent>
</SidebarGroup>`
const settings = `<div class="grid min-h-80 place-items-center">
  <Dialog>
    <DialogTrigger asChild><Button variant="outline">Open settings</Button></DialogTrigger>
    <DialogPortal>
      <DialogContent class="max-w-[min(42rem,94vw)] gap-0 overflow-hidden rounded-xl p-0">
        <DialogTitle class="sr-only">Settings</DialogTitle>
        <DialogDescription class="sr-only">Choose a category to update your preferences.</DialogDescription>
        <div class="grid min-h-72 sm:grid-cols-[13rem_1fr]">
          <Sidebar collapsible="none" class="w-full">
            <SidebarContent aria-label="Settings">
${indent(group('Settings', [item('Overview', 0), item('Notifications', 1), item('Security', 2)].join('\n')), 14)}
            </SidebarContent>
          </Sidebar>
          <section class="space-y-5 p-7">
            <h2 aria-live="polite" class="font-semibold">{selected()}</h2>
            <label class="flex items-center justify-between gap-2 text-sm">
              {selected() === 'Security' ? 'Login alerts' : selected() === 'Notifications' ? 'Daily digest' : 'Show profile'}
              <Switch checked={isChecked}
                onCheckedChange={value => preferences({ ...preferences(), [selected()]: value })} />
            </label>
          </section>
        </div>
      </DialogContent>
    </DialogPortal>
  </Dialog>
</div>`
const breadcrumb = `<Breadcrumb class="px-6 pt-4">
  <BreadcrumbList>
    <BreadcrumbItem>Studio</BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem><BreadcrumbPage>{selected()}</BreadcrumbPage></BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>`
const searchable = group('Pages', `{results().map(page => (
  <SidebarMenuItem key={page}>
    <SidebarMenuButton isActive={selected() === page} onClick={() => choose(page)}>{page}</SidebarMenuButton>
  </SidebarMenuItem>
))}
{!results().length && <SidebarMenuItem class="p-2 text-sm">No matching pages</SidebarMenuItem>}`)
const siteNavigation = `<header class="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background px-4">
  <SidebarTrigger />
  <NavigationMenu class="max-sm:**:data-[slot=navigation-menu-link]:px-1">
    <NavigationMenuList>
      {['Overview', 'Projects', 'Reports'].map(page => (
        <NavigationMenuItem key={page}>
          <NavigationMenuLink asChild>
            <button type="button" onClick={() => choose(page)}>{page}</button>
          </NavigationMenuLink>
        </NavigationMenuItem>
      ))}
    </NavigationMenuList>
  </NavigationMenu>
</header>`

export const sidebarBlocks = [
  panel('demo-sidebar', 'Minimal workspace navigation', mainGroup, { top: '', bottom: '' }),
  panel('demo-sidebar-controlled', 'Control sidebar state outside the panel', mainGroup, {
    setup: 'const expanded = createSignal(true)',
    provider: 'open={expanded} onOpenChange={value => expanded(value)}',
    main: `<Button class="m-4 w-fit" variant="outline" onClick={() => expanded(!expanded())}>
  {expanded() ? 'Hide navigation' : 'Show navigation'}
</Button>
${content}`,
  }),
  panel('demo-sidebar-header', 'Workspace branding and header navigation', mainGroup, { bottom: '' }),
  panel('demo-sidebar-footer', 'Account switcher in a footer menu', mainGroup, { bottom: account }),
  panel('demo-sidebar-group', 'Separate project navigation into groups', projectGroup),
  panel('demo-sidebar-group-action', 'Add a project from a group action', group('Projects', projects, addProject), {
    setup: "const projects = createSignal(['Launch', 'Roadmap'])",
  }),
  panel('demo-sidebar-group-collapsible', 'Toggle a section independently', section('Projects', ['Overview', 'Roadmap'])),
  panel('demo-sidebar-menu', 'Compact icon menu with tooltips', mainGroup, { props: 'collapsible="icon"', provider: 'defaultOpen={false}' }),
  panel('demo-sidebar-menu-action', 'Pin a project using a menu action', group('Projects', item('Launch', 3, pin)), {
    setup: 'const pinned = createSignal(false)',
  }),
  panel('demo-sidebar-menu-badge', 'Show unread counts beside links', group('Mail', item('Inbox', 1, '<SidebarMenuBadge>12</SidebarMenuBadge>'))),
  panel('demo-sidebar-menu-collapsible', 'Toggle the project submenu', group('Projects', submenu('Design', ['Overview', 'Assets'], 'collapsible'))),
  panel('demo-sidebar-menu-sub', 'Navigate a nested menu', group('Projects', submenu('Design', ['Overview', 'Assets'], 'static'))),
  panel('sidebar-01', 'Navigation grouped by section', mainGroup + '\n' + projectGroup),
  panel('sidebar-02', 'Collapsible navigation sections', [
    section('Workspace', ['Overview', 'Inbox']),
    section('Projects', ['Launch', 'Roadmap']),
  ].join('\n')),
  panel('sidebar-03', 'Nested navigation with submenus', submenus('static')),
  panel('sidebar-04', 'Floating sidebar with submenus', submenus('static'), { props: 'variant="floating"' }),
  panel('sidebar-05', 'Independently collapsible submenus', submenus('collapsible')),
  panel('sidebar-06', 'Submenus in dropdown menus', submenus('dropdown')),
  panel('sidebar-07', 'Collapsible icon rail with a workspace switcher', mainGroup + '\n' + projectGroup, {
    props: 'collapsible="icon"', top: switcher, bottom: account,
    setup: "const team = createSignal('Studio')",
  }),
  panel('sidebar-08', 'Inset sidebar with secondary navigation', mainGroup + '\n' + projectGroup, {
    props: 'variant="inset"', bottom: secondary,
  }),
  recipe('sidebar-09', 'Nested mail folders with search and unread filtering', mail, mailbox),
  panel('sidebar-10', 'Navigation actions inside a popover', mainGroup + '\n' + projectGroup, {
    bottom: secondary, main: actions + '\n' + content,
  }),
  panel('sidebar-11', 'Folders and files in an expandable tree', tree, { bottom: '' }),
  panel('sidebar-12', 'Calendar and selectable schedules', schedules, { provider: "style={{ '--sidebar-width': '17rem' }}" }),
  recipe('sidebar-13', 'Settings dialog with sidebar navigation', settings, `const preferences = createSignal<Record<string, boolean>>({ Overview: true })
const isChecked = () => preferences()[selected()] ?? false`),
  panel('sidebar-14', 'Right-aligned sidebar', submenus('collapsible'), { props: 'side="right"', main: breadcrumb + '\n' + content }),
  panel('sidebar-15', 'Left workspace and right schedule sidebars', mainGroup + '\n' + projectGroup, {
    props: 'collapsible="icon"',
    extra: `<Sidebar side="right" collapsible="none" class="sticky top-0 hidden h-svh w-72 lg:flex">
  <SidebarContent aria-label="Schedules">
${indent(schedules, 4)}
  </SidebarContent>
</Sidebar>`,
  }),
  panel('sidebar-16', 'Sticky header with filterable workspace pages', searchable, {
    props: 'class="h-[calc(100svh-3.5rem)]"',
    setup: `const query = createSignal('')
const pages = ['Overview', 'Inbox', 'Reports', 'Launch', 'Roadmap']
const results = () => pages.filter(page => page.toLowerCase().includes(query().toLowerCase()))`,
    siteHeader: `<header class="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background px-4">
  <SidebarTrigger />
  <span class="text-sm font-semibold">Studio</span>
  <SidebarInput class="ms-auto max-w-xs" type="search" aria-label="Search pages" placeholder="Find a page" value={query()}
    onInput={event => query(event.currentTarget.value)} />
</header>`,
  }),
  panel('v0-sidebar-16', 'Inset sidebar with a site navigation menu', submenus('collapsible'), {
    props: 'variant="inset" class="h-[calc(100svh-3.5rem)]"',
    siteHeader: siteNavigation, bottom: account, main: breadcrumb + '\n' + content,
  }),
]
