import type { JSX } from 'fict'
import { NavigationMenu as Primitive } from '@fictjs/radix-ui'
import { ChevronDownIcon } from '@/lib/component-icons'
import { cn } from '@/lib/cn'

type PrimitiveProps<T extends keyof typeof Primitive> = Parameters<(typeof Primitive)[T]>[0]

type MenuPosition = {
  align?: 'start' | 'center' | 'end'
  alignOffset?: number
  side?: 'top' | 'right' | 'bottom' | 'left' | 'inline-start' | 'inline-end'
  sideOffset?: number
}

export function NavigationMenu(props: PrimitiveProps<'Root'> & MenuPosition & { viewport?: boolean }) {
  const { class: classProp, className = classProp, viewport = true, children, align, alignOffset, side, sideOffset, ...rest } = props
  return (
    <Primitive.Root
      data-slot="navigation-menu"
      data-viewport={viewport ? 'true' : 'false'}
      class={cn('group/navigation-menu relative flex max-w-max flex-1 items-center justify-center', 'cn-navigation-menu', className)}
      {...rest}
    >
      {children}
      {viewport && <NavigationMenuViewport align={align} alignOffset={alignOffset} side={side} sideOffset={sideOffset} />}
    </Primitive.Root>
  )
}

export function NavigationMenuItem(props: PrimitiveProps<'Item'>) {
  const { class: classProp, className = classProp, ...rest } = props
  return <Primitive.Item data-slot="navigation-menu-item" class={cn('relative', className)} {...rest} />
}

export function NavigationMenuList(props: PrimitiveProps<'List'>) {
  const { class: classProp, className = classProp, ...rest } = props
  return <Primitive.List data-slot="navigation-menu-list" class={cn('group flex flex-1 list-none items-center justify-center gap-1', 'cn-navigation-menu-list', className)} {...rest} />
}

export function navigationMenuTriggerStyle(options: Pick<PrimitiveProps<'Trigger'>, 'class' | 'className'> = {}) {
  return cn(
    'group group/navigation-menu-trigger inline-flex h-9 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
    'cn-navigation-menu-trigger',
    options.className ?? options.class,
  )
}

export function NavigationMenuTrigger(props: PrimitiveProps<'Trigger'>) {
  const { class: classProp, className = classProp, asChild, children, ...rest } = props
  const classes = navigationMenuTriggerStyle({ className: cn(className) })
  if (asChild) return <Primitive.Trigger asChild data-slot="navigation-menu-trigger" class={classes} {...rest}>{children}</Primitive.Trigger>
  return (
    <Primitive.Trigger data-slot="navigation-menu-trigger" class={classes} {...rest}>
      {children}
      <ChevronDownIcon class={cn('ms-1 size-3 transition-transform group-data-[state=open]:rotate-180', 'cn-navigation-menu-trigger-icon')} />
    </Primitive.Trigger>
  )
}

export function NavigationMenuContent(props: PrimitiveProps<'Content'>) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <Primitive.Content
      data-slot="navigation-menu-content"
      class={cn(
        'start-0 top-0 w-full p-2 md:absolute md:w-auto',
        '[[data-slot=navigation-menu-item]>&]:absolute [[data-slot=navigation-menu-item]>&]:top-full [[data-slot=navigation-menu-item]>&]:z-50 [[data-slot=navigation-menu-item]>&]:mt-1.5 [[data-slot=navigation-menu-item]>&]:rounded-lg [[data-slot=navigation-menu-item]>&]:border [[data-slot=navigation-menu-item]>&]:bg-popover [[data-slot=navigation-menu-item]>&]:text-popover-foreground [[data-slot=navigation-menu-item]>&]:shadow-md',
        'cn-navigation-menu-content',
        className,
      )}
      {...rest}
    />
  )
}

export function NavigationMenuLink(props: PrimitiveProps<'Link'>) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <Primitive.Link
      data-slot="navigation-menu-link"
      class={cn('block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring', 'cn-navigation-menu-link', className)}
      {...rest}
    />
  )
}

export function NavigationMenuIndicator(props: PrimitiveProps<'Indicator'>) {
  const { class: classProp, className = classProp, children, ...rest } = props
  return (
    <Primitive.Indicator data-slot="navigation-menu-indicator" class={cn('top-full z-[1] flex h-1.5 items-end justify-center overflow-hidden', 'cn-navigation-menu-indicator', className)} {...rest}>
      {children ?? <span class={cn('relative top-1 size-2 rotate-45 rounded-tl-sm border bg-popover shadow-md', 'cn-navigation-menu-indicator-arrow')} />}
    </Primitive.Indicator>
  )
}

const sides = {
  bottom: 'top-full mt-[var(--nav-gap)]',
  top: 'bottom-full mb-[var(--nav-gap)]',
  left: 'right-full mr-[var(--nav-gap)]',
  right: 'left-full ml-[var(--nav-gap)]',
  'inline-start': 'end-full me-[var(--nav-gap)]',
  'inline-end': 'start-full ms-[var(--nav-gap)]',
}

function alignment(side: NonNullable<MenuPosition['side']>, align: NonNullable<MenuPosition['align']>) {
  if (side === 'top' || side === 'bottom') {
    if (align === 'center') return 'start-[calc(50%+var(--nav-offset))] -translate-x-1/2 rtl:translate-x-1/2'
    return align === 'end' ? 'end-[var(--nav-offset)]' : 'start-[var(--nav-offset)]'
  }
  if (align === 'center') return 'top-[calc(50%+var(--nav-offset))] -translate-y-1/2'
  return align === 'end' ? 'bottom-[var(--nav-offset)]' : 'top-[var(--nav-offset)]'
}

export function NavigationMenuPositioner(props: JSX.IntrinsicElements['div'] & MenuPosition) {
  const {
    class: classProp, className = classProp, children, style,
    side = 'bottom', align = 'start', sideOffset, alignOffset, ...rest
  } = props
  const dimensions = () => {
    const gap = Number.isFinite(sideOffset) ? sideOffset + 'px' : '0.375rem'
    const offset = Number.isFinite(alignOffset) ? alignOffset + 'px' : '0px'
    return typeof style === 'string'
      ? '--nav-gap:' + gap + ';--nav-offset:' + offset + ';' + style
      : { '--nav-gap': gap, '--nav-offset': offset, ...style }
  }
  return (
    <div
      data-slot="navigation-menu-positioner"
      data-side={side}
      data-align={align}
      class={cn('absolute isolate z-50 flex justify-center', sides[side], alignment(side, align), 'cn-navigation-menu-positioner', className)}
      style={dimensions()}
      {...rest}
    >
      {children ?? <ViewportSurface />}
    </div>
  )
}

function ViewportSurface(props: PrimitiveProps<'Viewport'>) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <Primitive.Viewport
      data-slot="navigation-menu-viewport"
      class={cn('relative h-[var(--radix-navigation-menu-viewport-height)] w-full overflow-hidden rounded-md border bg-popover text-popover-foreground shadow md:w-[var(--radix-navigation-menu-viewport-width)]', 'cn-navigation-menu-viewport', className)}
      {...rest}
    />
  )
}

export function NavigationMenuViewport(props: PrimitiveProps<'Viewport'> & MenuPosition) {
  const { align, alignOffset, side, sideOffset, ...rest } = props
  return (
    <NavigationMenuPositioner align={align} alignOffset={alignOffset} side={side} sideOffset={sideOffset}>
      <ViewportSurface {...rest} />
    </NavigationMenuPositioner>
  )
}
