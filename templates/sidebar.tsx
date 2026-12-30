import { createContext, createEffect, onDestroy, onMount, untrack, useContext, type JSX } from 'fict'
import { createSignal, reactive } from 'fict/advanced'
import { jsx } from 'fict/jsx-runtime'
import { Slot } from '@fictjs/radix-ui'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetPortal, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { PanelLeftIcon } from '@/lib/component-icons'
import { cn } from '@/lib/cn'
import { renderChild, type RenderTarget } from '@fictjs/shadcn-primitives/render-element'
import { useIsMobile } from '@/lib/hooks/use-mobile'

type DivProps = JSX.IntrinsicElements['div']
type ButtonProps = JSX.IntrinsicElements['button']
type AnchorProps = JSX.IntrinsicElements['a']
type SlotProps = Parameters<typeof Slot.Root>[0]
type BooleanProp = boolean | (() => boolean)
type Change = boolean | ((current: boolean) => boolean)

export interface SidebarContextValue {
  readonly open: boolean
  readonly state: 'expanded' | 'collapsed'
  readonly isMobile: boolean
  readonly openMobile: boolean
  setOpen: (open: Change) => void
  setOpenMobile: (open: Change) => void
  toggleSidebar: () => void
}

export type SidebarProviderProps = DivProps & {
  defaultOpen?: boolean
  open?: BooleanProp
  onOpenChange?: (open: boolean) => void
  openMobile?: BooleanProp
  defaultOpenMobile?: boolean
  onOpenMobileChange?: (open: boolean) => void
  cookieName?: string | false
  keyboardShortcut?: string | false
  mobileQuery?: string
}

export type SidebarProps = JSX.IntrinsicElements['aside'] & {
  side?: 'left' | 'right'
  variant?: 'sidebar' | 'floating' | 'inset'
  collapsible?: 'offcanvas' | 'icon' | 'none'
  position?: 'fixed' | 'sticky'
  mobileTitle?: string
  mobileDescription?: string
}

const SidebarContext = createContext<SidebarContextValue | null>(null)
const read = (value?: BooleanProp) => typeof value === 'function' ? value() : value

function createSidebar(props: SidebarProviderProps, mobile: () => boolean): SidebarContextValue {
  const desktop = createSignal(props.defaultOpen ?? true)
  const drawer = createSignal(props.defaultOpenMobile ?? false)
  const open = () => read(props.open) ?? desktop()
  const openMobile = () => read(props.openMobile) ?? drawer()
  function setOpen(request: Change) {
    const next = typeof request === 'function' ? request(open()) : request
    if (props.open === undefined) desktop(next)
    props.onOpenChange?.(next)
    if (props.cookieName === false || typeof document === 'undefined' || open() !== next) return
    // Sandboxed and privacy-restricted frames may disable cookies entirely.
    try {
      document.cookie = encodeURIComponent(props.cookieName ?? 'sidebar_state') + '=' + next + '; path=/; max-age=604800; SameSite=Lax'
    } catch { /* The state is still available in memory. */ }
  }
  function setOpenMobile(request: Change) {
    const next = typeof request === 'function' ? request(openMobile()) : request
    if (props.openMobile === undefined) drawer(next)
    props.onOpenMobileChange?.(next)
  }
  return {
    get open() { return open() },
    get state() { return open() ? 'expanded' : 'collapsed' },
    get openMobile() { return openMobile() },
    get isMobile() { return mobile() },
    setOpen,
    setOpenMobile,
    toggleSidebar: () => mobile() ? setOpenMobile(!openMobile()) : setOpen(!open()),
  }
}

export function useSidebar() {
  const context = useContext(SidebarContext)
  if (!context) throw new Error('useSidebar must be used inside a SidebarProvider')
  return context
}

export function SidebarProvider(props: SidebarProviderProps) {
  const {
    class: classProp, className = classProp, style, children, defaultOpen, open, onOpenChange, openMobile, defaultOpenMobile,
    onOpenMobileChange, cookieName, keyboardShortcut, mobileQuery, ...rest
  } = props
  const mobile = useIsMobile(mobileQuery)
  const sidebar = untrack(() => createSidebar(props, () => mobile()))
  const dimensions = () => typeof style === 'string'
    ? '--sidebar-width:16rem;--sidebar-width-icon:3rem;' + style
    : { '--sidebar-width': '16rem', '--sidebar-width-icon': '3rem', ...style }

  function keyDown(event: KeyboardEvent) {
    const key = props.keyboardShortcut ?? 'b'
    if (!key || event.defaultPrevented || event.repeat || event.isComposing || event.altKey || event.shiftKey) return
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === key.toLowerCase()) {
      event.preventDefault()
      sidebar.toggleSidebar()
    }
  }
  onMount(() => {
    if (typeof window !== 'undefined') window.addEventListener('keydown', keyDown)
  })
  onDestroy(() => {
    if (typeof window !== 'undefined') window.removeEventListener('keydown', keyDown)
  })
  createEffect(() => {
    if (!sidebar.isMobile && sidebar.openMobile) untrack(() => sidebar.setOpenMobile(false))
  })

  return (
    <SidebarContext.Provider value={sidebar}>
      <TooltipProvider delayDuration={0}>
        <div data-slot="sidebar-wrapper" style={dimensions()}
          class={cn('group/sidebar-wrapper flex min-h-svh w-full has-[[data-variant=inset]]:bg-sidebar', className)} {...rest}>
          {children}
        </div>
      </TooltipProvider>
    </SidebarContext.Provider>
  )
}

export function Sidebar(props: SidebarProps) {
  const context = useContext(SidebarContext)
  const {
    class: classProp, className = classProp, children, side = 'left', variant = 'sidebar', collapsible = 'offcanvas', position = 'fixed',
    mobileTitle = 'Sidebar', mobileDescription = 'Navigation for this page', dir, ref, ...rest
  } = props
  // Preserve the standalone navigation panel used by existing Fict layouts.
  if (!context || collapsible === 'none') {
    return (
      <aside ref={ref} dir={dir} data-slot="sidebar" data-sidebar="sidebar" data-side={side} data-variant={variant}
        class={cn('flex h-full w-[var(--sidebar-width,18rem)] shrink-0 flex-col bg-sidebar text-sidebar-foreground',
          side === 'left' ? 'border-r' : 'border-l', className)} {...rest}>
        {children}
      </aside>
    )
  }
  const sidebar = context
  const icon = () => !sidebar.open && collapsible === 'icon'
  const hidden = () => !sidebar.open && collapsible === 'offcanvas'
  const width = () => !icon() ? 'w-[var(--sidebar-width)]' : variant === 'sidebar'
    ? 'w-[var(--sidebar-width-icon)]' : 'w-[calc(var(--sidebar-width-icon)+1rem)]'

  // The desktop ref belongs to an aside. On mobile the same owner receives
  // the sheet's div, including the null callback when the panel unmounts.
  function setMobileRef(node: HTMLDivElement | null) {
    if (typeof ref === 'function') ref(node)
    else if (ref) ref.current = node
  }
  const mobileOpen = () => sidebar.openMobile
  return sidebar.isMobile ? (
    <Sheet open={mobileOpen} onOpenChange={sidebar.setOpenMobile}>
      <SheetPortal>
        <SheetContent ref={ref ? setMobileRef : undefined} side={side} dir={dir} data-slot="sidebar" data-sidebar="sidebar" data-mobile="true"
          class={cn('flex w-[min(18rem,90vw)] flex-col gap-0 bg-sidebar p-0 text-sidebar-foreground', className)} {...rest}>
          <SheetTitle class="sr-only">{mobileTitle}</SheetTitle>
          <SheetDescription class="sr-only">{mobileDescription}</SheetDescription>
          {children}
        </SheetContent>
      </SheetPortal>
    </Sheet>
  ) : (
    <div data-slot="sidebar" data-state={sidebar.state} data-variant={variant} data-side={side}
      data-collapsible={sidebar.open ? '' : collapsible} dir={dir}
      class={cn('group peer shrink-0 text-sidebar-foreground', position === 'sticky' && 'sticky top-0 self-start')}>
      {position === 'fixed' ? (
        <div data-slot="sidebar-gap" aria-hidden="true"
          class={cn('relative bg-transparent transition-[width] duration-200 ease-linear', hidden() ? 'w-0' : width(), 'cn-sidebar-gap')} />
      ) : null}
      <aside
        ref={ref}
        data-slot="sidebar-container"
        data-side={side}
        inert={hidden() || undefined}
        class={cn(
          'inset-y-0 z-10 flex h-svh transition-[width,transform] duration-200 ease-linear motion-reduce:transition-none',
          position === 'fixed' ? 'fixed' : 'relative',
          side === 'left' ? 'left-0' : 'right-0',
          width(),
          variant !== 'sidebar' ? 'p-2' : side === 'left' ? 'border-r border-sidebar-border' : 'border-l border-sidebar-border',
          hidden() && (side === 'left' ? '-translate-x-full' : 'translate-x-full'),
          hidden() && position === 'sticky' && 'w-0 overflow-hidden border-0 p-0',
          className,
        )}
        {...rest}
      >
        <div data-sidebar="sidebar" data-slot="sidebar-inner"
          class={cn('flex size-full flex-col bg-sidebar', variant === 'floating' && 'rounded-xl border border-sidebar-border shadow-sm', 'cn-sidebar-inner')}>
          {children}
        </div>
      </aside>
    </div>
  )
}

export function SidebarTrigger(props: ButtonProps) {
  const context = useSidebar()
  const { class: classProp, className = classProp, children, onClick, ...rest } = props
  return (
    <Button type="button" variant="ghost" size="icon" data-sidebar="trigger" data-slot="sidebar-trigger"
      aria-label="Toggle Sidebar" aria-expanded={context.isMobile ? context.openMobile : context.open}
      class={cn('size-8', className)}
      onClick={event => { onClick?.(event); if (!event.defaultPrevented) context.toggleSidebar() }}
      {...rest}>
      {children ?? (
        <PanelLeftIcon class="size-4 rtl:rotate-180" />
      )}
    </Button>
  )
}

export function SidebarRail(props: ButtonProps) {
  const context = useSidebar()
  const { class: classProp, className = classProp, onClick, ...rest } = props
  return (
    <button type="button" data-sidebar="rail" data-slot="sidebar-rail" aria-label="Toggle Sidebar" title="Toggle Sidebar" tabIndex={-1}
      class={cn('absolute inset-y-0 z-20 hidden w-4 cursor-ew-resize items-stretch justify-center after:w-px hover:after:bg-sidebar-border group-data-[side=left]:-right-2 group-data-[side=right]:-left-2 md:flex', 'cn-sidebar-rail', className)}
      onClick={event => { onClick?.(event); if (!event.defaultPrevented) context.toggleSidebar() }} {...rest} />
  )
}

export function SidebarInset(props: JSX.IntrinsicElements['main']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <main data-slot="sidebar-inset" class={cn('relative flex min-w-0 flex-1 flex-col bg-background md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm', 'cn-sidebar-inset', className)} {...rest} />
}

export function SidebarInput(props: JSX.IntrinsicElements['input']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <Input data-slot="sidebar-input" data-sidebar="input" class={cn('h-8 w-full bg-background shadow-none', 'cn-sidebar-input', className)} {...rest} />
}

export function SidebarSeparator(props: Parameters<typeof Separator>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <Separator data-slot="sidebar-separator" data-sidebar="separator" class={cn('mx-2 w-auto bg-sidebar-border', 'cn-sidebar-separator', className)} {...rest} />
}

type LabelElement = keyof JSX.IntrinsicElements | ((props: Pick<DivProps, 'children' | 'class'>) => JSX.Element)

export function SidebarGroupLabel(props: DivProps & RenderTarget & { asChild?: boolean; elementType?: LabelElement }) {
  const { class: classProp, className = classProp, asChild, render, elementType, ...rest } = props
  const target = render ?? (elementType && !asChild ? jsx(elementType, {}) : undefined)
  const classes = cn('flex h-8 shrink-0 items-center rounded-md px-2 text-xs font-medium text-sidebar-foreground/70 outline-none ring-sidebar-ring transition-[margin,opacity] group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0', 'cn-sidebar-group-label', className)
  return asChild || target != null
    ? <Slot.Root data-slot="sidebar-group-label" data-sidebar="group-label" class={classes} {...rest}>{renderChild(target, () => props.children)}</Slot.Root>
    : <div data-slot="sidebar-group-label" data-sidebar="group-label" class={classes} {...rest} />
}

type SlottedButton =
  | (ButtonProps & { asChild?: false; render?: never })
  | (SlotProps & { asChild: true; render?: never })
  | (SlotProps & { render: RenderTarget['render']; asChild?: false })
function SidebarAction(props: SlottedButton & { part: 'menu-action' | 'group-action' }) {
  const { class: classProp, className = classProp, part, asChild, render, ...rest } = props
  const classes = cn(
    'absolute flex size-5 items-center justify-center rounded-md text-sidebar-foreground outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:hidden after:absolute after:-inset-2 md:after:hidden',
    part === 'menu-action' ? 'cn-sidebar-menu-action' : 'cn-sidebar-group-action',
    part === 'menu-action' ? 'end-1 top-1.5 peer-data-[size=sm]/menu-button:top-1 peer-data-[size=lg]/menu-button:top-3.5' : 'end-3 top-3.5',
    className,
  )
  if (asChild || render != null) {
    const slotted = rest as SlotProps
    return <Slot.Root data-slot={part === 'menu-action' ? 'sidebar-menu-action' : 'sidebar-group-action'} data-sidebar={part} class={classes} {...slotted}>{renderChild(render, () => props.children)}</Slot.Root>
  }
  const button = rest as ButtonProps
  return <button data-slot={part === 'menu-action' ? 'sidebar-menu-action' : 'sidebar-group-action'} data-sidebar={part} type="button" class={classes} {...button} />
}

export function SidebarGroupAction(props: SlottedButton) {
  return <SidebarAction {...props} part="group-action" />
}

export function SidebarMenuAction(props: SlottedButton & { showOnHover?: boolean }) {
  const { class: classProp, className = classProp, showOnHover, ...rest } = props
  return (
    <SidebarAction {...rest} part="menu-action" class={cn(
      showOnHover && 'md:opacity-0 group-hover/menu-item:opacity-100 group-focus-within/menu-item:opacity-100 data-[state=open]:opacity-100',
      className,
    )} />
  )
}

export function SidebarHeader(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot="sidebar-header" data-sidebar="header" class={cn('flex flex-col gap-2 p-2', 'cn-sidebar-header', className)} {...rest} />
}

export function SidebarFooter(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot="sidebar-footer" data-sidebar="footer" class={cn('flex flex-col gap-2 p-2', 'cn-sidebar-footer', className)} {...rest} />
}

export function SidebarContent(props: JSX.IntrinsicElements['nav']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <nav data-slot="sidebar-content" data-sidebar="content" class={cn('flex min-h-0 flex-1 flex-col gap-2 overflow-auto group-data-[collapsible=icon]:overflow-hidden', 'cn-sidebar-content', className)} {...rest} />
}

export function SidebarGroup(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot="sidebar-group" data-sidebar="group" class={cn('relative flex w-full min-w-0 flex-col p-2', 'cn-sidebar-group', className)} {...rest} />
}

export function SidebarGroupContent(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot="sidebar-group-content" data-sidebar="group-content" class={cn('w-full text-sm', 'cn-sidebar-group-content', className)} {...rest} />
}

export function SidebarMenu(props: JSX.IntrinsicElements['ul']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <ul data-slot="sidebar-menu" data-sidebar="menu" class={cn('flex w-full min-w-0 flex-col gap-1', 'cn-sidebar-menu', className)} {...rest} />
}

export function SidebarMenuItem(props: JSX.IntrinsicElements['li']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <li data-slot="sidebar-menu-item" data-sidebar="menu-item" class={cn('group/menu-item relative', className)} {...rest} />
}

export function SidebarMenuBadge(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot="sidebar-menu-badge" data-sidebar="menu-badge" class={cn('pointer-events-none absolute end-1 top-1.5 flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-xs font-medium tabular-nums select-none group-data-[collapsible=icon]:hidden peer-data-[active=true]/menu-button:text-sidebar-accent-foreground', 'cn-sidebar-menu-badge', className)} {...rest} />
}

export function SidebarMenuSub(props: JSX.IntrinsicElements['ul']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <ul data-slot="sidebar-menu-sub" data-sidebar="menu-sub" class={cn('mx-3.5 flex min-w-0 flex-col gap-1 border-s border-sidebar-border px-2.5 py-0.5 group-data-[collapsible=icon]:hidden', 'cn-sidebar-menu-sub', className)} {...rest} />
}

export function SidebarMenuSubItem(props: JSX.IntrinsicElements['li']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <li data-slot="sidebar-menu-sub-item" data-sidebar="menu-sub-item" class={cn('group/menu-sub-item relative', className)} {...rest} />
}

export function SidebarSection(props: JSX.IntrinsicElements['section']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <section class={cn('space-y-1', className)} {...rest} />
}

export function SidebarSectionTitle(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div class={cn('px-2 py-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground', className)} {...rest} />
}

export function SidebarItem(props: ButtonProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <button
      type='button'
      class={cn('flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm text-start transition-colors hover:bg-accent hover:text-accent-foreground', className)}
      {...rest}
    />
  )
}

export function SidebarLink(props: AnchorProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <a class={cn('flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground', className)} {...rest} />
}

type Tip = string | Parameters<typeof TooltipContent>[0]
type MenuButtonProps = ((SlottedButton & { href?: never }) | (
  AnchorProps & { href: string; asChild?: false; render?: never }
)) & {
  variant?: 'default' | 'outline'
  size?: 'sm' | 'default' | 'lg'
  isActive?: boolean
  tooltip?: Tip
}

export function SidebarMenuButton(props: Extract<MenuButtonProps, { href: string }>): JSX.Element
export function SidebarMenuButton(props: Extract<MenuButtonProps, { asChild?: false; href?: never; render?: never }>): JSX.Element
export function SidebarMenuButton(props: MenuButtonProps): JSX.Element
export function SidebarMenuButton(props: MenuButtonProps) {
  const context = useContext(SidebarContext)
  const { asChild, render, href, class: classProp, className = classProp, variant, size = 'default', isActive = false, tooltip, ...rest } = props
  const classes = cn(
    'peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-start text-sm outline-none ring-sidebar-ring transition-[width,height,padding] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 group-has-[[data-sidebar=menu-action]]/menu-item:pe-8 data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0',
    'cn-sidebar-menu-button',
    variant === 'outline' ? 'cn-sidebar-menu-button-variant-outline border border-sidebar-border bg-background shadow-sm' : 'cn-sidebar-menu-button-variant-default',
    size === 'sm' ? 'cn-sidebar-menu-button-size-sm h-7 text-xs' : size === 'lg' ? 'cn-sidebar-menu-button-size-lg h-12' : 'cn-sidebar-menu-button-size-default h-8',
    className,
  )
  const slotted = rest as SlotProps
  const button = rest as ButtonProps
  // A slot needs a vnode so it can supply children. Bind the attributes
  // independently so a URL change keeps the same focused link.
  const target = untrack(() => props.href !== undefined)
    ? jsx('a', { href: reactive(() => props.href), 'aria-current': reactive(() => props.isActive ? 'page' : undefined) })
    : render
  const custom = asChild || target != null
  const attributes = {
    'data-slot': 'sidebar-menu-button',
    'data-sidebar': 'menu-button',
    'data-size': size,
    'data-active': isActive,
    class: classes,
  }
  const shown = createSignal(false)
  const enabled = () => context?.state === 'collapsed' && !context.isMobile
  const isOpen = () => enabled() && shown()
  function change(next: boolean) {
    shown(enabled() && next)
  }
  const settings = typeof tooltip === 'string' ? { children: tooltip } : tooltip ?? {}
  if (!tooltip || !context) {
    if (custom) return <Slot.Root {...attributes} {...slotted}>{renderChild(target, () => props.children)}</Slot.Root>
    return <button type="button" {...attributes} {...button} />
  }
  // Let the trigger own the host. Passing a native spread through a second
  // slot loses its focus handlers and can freeze the parent's aria-expanded.
  return (
    <Tooltip open={isOpen} onOpenChange={change}>
      <TooltipTrigger asChild={custom} type={custom ? undefined : 'button'} {...attributes} {...button}>
        {renderChild(target, () => props.children)}
      </TooltipTrigger>
      <TooltipContent side="right" align="center" {...settings} />
    </Tooltip>
  )
}

export function SidebarMenuSubButton(props: AnchorProps & RenderTarget & { asChild?: boolean; size?: 'sm' | 'md'; isActive?: boolean }) {
  const { asChild, render, class: classProp, className = classProp, size = 'md', isActive = false, ...rest } = props
  const classes = cn(
    'flex h-7 min-w-0 items-center gap-2 overflow-hidden rounded-md px-2 outline-none ring-sidebar-ring hover:bg-sidebar-accent focus-visible:ring-2 data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground group-data-[collapsible=icon]:hidden [&>span:last-child]:truncate [&>svg]:size-4',
    size === 'sm' ? 'text-xs' : 'text-sm', 'cn-sidebar-menu-sub-button', className,
  )
  if (asChild || render != null) {
    const slotted = rest as SlotProps
    return <Slot.Root data-slot="sidebar-menu-sub-button" data-sidebar="menu-sub-button" data-size={size} data-active={isActive} class={classes} {...slotted}>{renderChild(render, () => props.children)}</Slot.Root>
  }
  return <a data-slot="sidebar-menu-sub-button" data-sidebar="menu-sub-button" data-size={size} data-active={isActive} class={classes} {...rest} />
}

export function SidebarMenuSkeleton(props: DivProps & { showIcon?: boolean }) {
  const { class: classProp, className = classProp, showIcon, ...rest } = props
  return (
    <div data-slot="sidebar-menu-skeleton" data-sidebar="menu-skeleton" class={cn('flex h-8 items-center gap-2 rounded-md px-2', 'cn-sidebar-menu-skeleton', className)} {...rest}>
      {showIcon ? <Skeleton data-sidebar="menu-skeleton-icon" class="cn-sidebar-menu-skeleton-icon size-4 rounded-md" /> : null}
      <Skeleton data-sidebar="menu-skeleton-text" class="cn-sidebar-menu-skeleton-text h-4 w-2/3" />
    </div>
  )
}
