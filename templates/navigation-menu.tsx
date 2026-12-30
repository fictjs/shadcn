import type { JSX } from 'fict'
import { NavigationMenu as Primitive } from '@fictjs/radix-ui'
import { cn } from '@/lib/cn'

type PrimitiveProps<T extends keyof typeof Primitive> = Parameters<(typeof Primitive)[T]>[0]

export function NavigationMenu(props: PrimitiveProps<'Root'> & { viewport?: boolean }) {
  const { class: classProp, className = classProp, viewport = true, children, ...rest } = props
  return (
    <Primitive.Root
      data-slot="navigation-menu"
      data-viewport={viewport ? 'true' : 'false'}
      class={cn('group/navigation-menu relative flex max-w-max flex-1 items-center justify-center', 'cn-navigation-menu', className)}
      {...rest}
    >
      {children}
      {viewport && <NavigationMenuViewport />}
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
    'group inline-flex h-9 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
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
      <svg viewBox="0 0 24 24" class={cn('ms-1 size-3 transition-transform group-data-[state=open]:rotate-180', 'cn-navigation-menu-trigger-icon')} fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="m6 9 6 6 6-6" />
      </svg>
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
        'group-data-[viewport=false]/navigation-menu:absolute group-data-[viewport=false]/navigation-menu:top-full group-data-[viewport=false]/navigation-menu:z-50 group-data-[viewport=false]/navigation-menu:mt-1.5 group-data-[viewport=false]/navigation-menu:rounded-lg group-data-[viewport=false]/navigation-menu:border group-data-[viewport=false]/navigation-menu:bg-popover group-data-[viewport=false]/navigation-menu:text-popover-foreground group-data-[viewport=false]/navigation-menu:shadow-md',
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

export function NavigationMenuPositioner(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot="navigation-menu-positioner" class={cn('absolute start-0 top-full isolate z-50 flex justify-center', 'cn-navigation-menu-positioner', className)} {...rest} />
}

export function NavigationMenuViewport(props: PrimitiveProps<'Viewport'>) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <NavigationMenuPositioner>
      <Primitive.Viewport
        data-slot="navigation-menu-viewport"
        class={cn('relative mt-1.5 h-[var(--radix-navigation-menu-viewport-height)] w-full overflow-hidden rounded-md border bg-popover text-popover-foreground shadow md:w-[var(--radix-navigation-menu-viewport-width)]', 'cn-navigation-menu-viewport', className)}
        {...rest}
      />
    </NavigationMenuPositioner>
  )
}
