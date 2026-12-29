import type { RegistryEntry } from '../types'

function submenuTrigger(menu: 'DropdownMenu' | 'ContextMenu' | 'Menubar') {
  return `export function ${menu}SubTrigger(props: GenericProps & { onSelect?: (event: Event) => void }) {
  const { class: classProp, className = classProp, inset, onSelect, ...rest } = props
  return (
    <${menu}Primitive.SubTrigger
      class={cn('flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent data-[state=open]:bg-accent', inset && 'pl-8', className)}
      onSelect={event => {
        onSelect?.(event)
        // Pointer movement can already have opened this branch before the click.
        const trigger = event.currentTarget as HTMLElement | null
        if (trigger?.getAttribute('aria-expanded') === 'true') event.preventDefault()
      }}
      {...rest}
    />
  )
}`
}

export const navigationComponentRegistry: RegistryEntry[] = [
  {
    name: 'dropdown-menu',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Dropdown menu wrappers',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: ['separator'],
    files: [
      {
        path: '{{componentsDir}}/dropdown-menu.tsx',
        content:
          context => `import type { FictNode, JSX } from 'fict'
import { DropdownMenu as DropdownMenuPrimitive } from '@fictjs/radix-ui'

import { cn } from '${context.imports.cn}'

export const DropdownMenu = DropdownMenuPrimitive.Root
export const DropdownMenuRadio = DropdownMenuPrimitive.RadioGroup
export const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup
export const DropdownMenuGroup = DropdownMenuPrimitive.Group
export const DropdownMenuPortal = DropdownMenuPrimitive.Portal
export const DropdownMenuSub = DropdownMenuPrimitive.Sub

type GenericProps = {
  class?: string
  className?: string
  inset?: boolean
  children?: FictNode
  [key: string]: unknown
}

export function DropdownMenuTrigger(props: GenericProps) {
  return <DropdownMenuPrimitive.Trigger {...props} />
}

export function DropdownMenuContent(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <DropdownMenuPrimitive.Content
      class={cn('z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md', className)}
      {...rest}
    />
  )
}

export function DropdownMenuItem(props: Parameters<typeof DropdownMenuPrimitive.Item>[0] & { inset?: boolean; variant?: 'default' | 'destructive' }) {
  const { class: classProp, className = classProp, inset, variant = 'default', ...rest } = props
  return (
    <DropdownMenuPrimitive.Item
      data-slot='dropdown-menu-item'
      data-inset={inset}
      data-variant={variant}
      class={cn(
        'cn-dropdown-menu-item relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm select-none outline-none',
        'focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        inset && 'ps-8',
        variant === 'destructive' && 'text-destructive focus:bg-destructive/10 focus:text-destructive data-[highlighted]:bg-destructive/10',
        className,
      )}
      {...rest}
    />
  )
}

export function DropdownMenuCheckboxItem(props: Parameters<typeof DropdownMenuPrimitive.CheckboxItem>[0] & { inset?: boolean }) {
  const { class: classProp, className = classProp, children, inset, ...rest } = props
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot='dropdown-menu-checkbox-item' data-inset={inset}
      class={cn('cn-dropdown-menu-checkbox-item group/choice relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pe-2 ps-8 text-sm select-none outline-none focus:bg-accent data-[highlighted]:bg-accent data-[disabled]:pointer-events-none data-[disabled]:opacity-50', inset && 'ps-12', className)}
      {...rest}
    >
      <DropdownMenuPrimitive.ItemIndicator aria-hidden='true' data-slot='dropdown-menu-item-indicator' class='absolute start-2 flex size-4 items-center justify-center text-xs'>
        <span class='group-data-[state=indeterminate]/choice:hidden'>✓</span>
        <span class='hidden group-data-[state=indeterminate]/choice:inline'>−</span>
      </DropdownMenuPrimitive.ItemIndicator>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

export function DropdownMenuRadioItem(props: Parameters<typeof DropdownMenuPrimitive.RadioItem>[0] & { inset?: boolean }) {
  const { class: classProp, className = classProp, children, inset, ...rest } = props
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot='dropdown-menu-radio-item' data-inset={inset}
      class={cn('cn-dropdown-menu-radio-item group/choice relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pe-2 ps-8 text-sm select-none outline-none focus:bg-accent data-[highlighted]:bg-accent data-[disabled]:pointer-events-none data-[disabled]:opacity-50', inset && 'ps-12', className)}
      {...rest}
    >
      <DropdownMenuPrimitive.ItemIndicator aria-hidden='true' data-slot='dropdown-menu-item-indicator' class='absolute start-2 flex size-4 items-center justify-center text-xs'>
        ●
      </DropdownMenuPrimitive.ItemIndicator>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
}

export function DropdownMenuLabel(props: GenericProps) {
  const { class: classProp, className = classProp, inset, ...rest } = props
  return <DropdownMenuPrimitive.Label class={cn('px-2 py-1.5 text-sm font-semibold', inset && 'pl-8', className)} {...rest} />
}

export function DropdownMenuSeparator(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <DropdownMenuPrimitive.Separator class={cn('-mx-1 my-1 h-px bg-muted', className)} {...rest} />
}

export function DropdownMenuShortcut(props: JSX.IntrinsicElements['span']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span class={cn('ml-auto text-xs tracking-widest text-muted-foreground', className)} {...rest} />
}

${submenuTrigger('DropdownMenu')}

export function DropdownMenuSubContent(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <DropdownMenuPrimitive.SubContent
      class={cn('z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg', className)}
      {...rest}
    />
  )
}
`,
      },
    ],
  },
  {
    name: 'context-menu',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Context menu wrappers',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: ['separator'],
    files: [
      {
        path: '{{componentsDir}}/context-menu.tsx',
        content: context => `import type { FictNode, JSX } from 'fict'
import { ContextMenu as ContextMenuPrimitive } from '@fictjs/radix-ui'

import { cn } from '${context.imports.cn}'

export const ContextMenu = ContextMenuPrimitive.Root
export const ContextMenuPortal = ContextMenuPrimitive.Portal
export const ContextMenuTrigger = ContextMenuPrimitive.Trigger
export const ContextMenuSub = ContextMenuPrimitive.Sub
export const ContextMenuGroup = ContextMenuPrimitive.Group
export const ContextMenuRadioGroup = ContextMenuPrimitive.RadioGroup

type GenericProps = {
  class?: string
  className?: string
  inset?: boolean
  children?: FictNode
  [key: string]: unknown
}

export function ContextMenuContent(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <ContextMenuPrimitive.Content
      class={cn('z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md', className)}
      {...rest}
    />
  )
}

export function ContextMenuItem(props: Parameters<typeof ContextMenuPrimitive.Item>[0] & { inset?: boolean; variant?: 'default' | 'destructive' }) {
  const { class: classProp, className = classProp, inset, variant = 'default', ...rest } = props
  return (
    <ContextMenuPrimitive.Item
      data-slot='context-menu-item'
      data-inset={inset}
      data-variant={variant}
      class={cn(
        'cn-context-menu-item relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm select-none outline-none',
        'focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        inset && 'ps-8',
        variant === 'destructive' && 'text-destructive focus:bg-destructive/10 focus:text-destructive data-[highlighted]:bg-destructive/10',
        className,
      )}
      {...rest}
    />
  )
}

export function ContextMenuCheckboxItem(props: Parameters<typeof ContextMenuPrimitive.CheckboxItem>[0] & { inset?: boolean }) {
  const { class: classProp, className = classProp, children, inset, ...rest } = props
  return (
    <ContextMenuPrimitive.CheckboxItem
      data-slot='context-menu-checkbox-item' data-inset={inset}
      class={cn('cn-context-menu-checkbox-item group/choice relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pe-2 ps-8 text-sm select-none outline-none focus:bg-accent data-[highlighted]:bg-accent data-[disabled]:pointer-events-none data-[disabled]:opacity-50', inset && 'ps-12', className)}
      {...rest}
    >
      <ContextMenuPrimitive.ItemIndicator aria-hidden='true' data-slot='context-menu-item-indicator' class='absolute start-2 flex size-4 items-center justify-center text-xs'>
        <span class='group-data-[state=indeterminate]/choice:hidden'>✓</span>
        <span class='hidden group-data-[state=indeterminate]/choice:inline'>−</span>
      </ContextMenuPrimitive.ItemIndicator>
      {children}
    </ContextMenuPrimitive.CheckboxItem>
  )
}

export function ContextMenuRadioItem(props: Parameters<typeof ContextMenuPrimitive.RadioItem>[0] & { inset?: boolean }) {
  const { class: classProp, className = classProp, children, inset, ...rest } = props
  return (
    <ContextMenuPrimitive.RadioItem
      data-slot='context-menu-radio-item' data-inset={inset}
      class={cn('cn-context-menu-radio-item group/choice relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pe-2 ps-8 text-sm select-none outline-none focus:bg-accent data-[highlighted]:bg-accent data-[disabled]:pointer-events-none data-[disabled]:opacity-50', inset && 'ps-12', className)}
      {...rest}
    >
      <ContextMenuPrimitive.ItemIndicator aria-hidden='true' data-slot='context-menu-item-indicator' class='absolute start-2 flex size-4 items-center justify-center text-xs'>
        ●
      </ContextMenuPrimitive.ItemIndicator>
      {children}
    </ContextMenuPrimitive.RadioItem>
  )
}

export function ContextMenuLabel(props: GenericProps) {
  const { class: classProp, className = classProp, inset, ...rest } = props
  return <ContextMenuPrimitive.Label class={cn('px-2 py-1.5 text-sm font-semibold', inset && 'pl-8', className)} {...rest} />
}

export function ContextMenuSeparator(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <ContextMenuPrimitive.Separator class={cn('-mx-1 my-1 h-px bg-muted', className)} {...rest} />
}

export function ContextMenuShortcut(props: JSX.IntrinsicElements['span']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span class={cn('ml-auto text-xs tracking-widest text-muted-foreground', className)} {...rest} />
}

${submenuTrigger('ContextMenu')}

export function ContextMenuSubContent(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <ContextMenuPrimitive.SubContent
      class={cn('z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg', className)}
      {...rest}
    />
  )
}
`,
      },
    ],
  },
  {
    name: 'menubar',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Menubar wrappers',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: [],
    files: [
      {
        path: '{{componentsDir}}/menubar.tsx',
        content: context => `import type { FictNode } from 'fict'
import { Menubar as MenubarPrimitive } from '@fictjs/radix-ui'

import { cn } from '${context.imports.cn}'

export const Menubar = MenubarPrimitive.Root
export const MenubarPortal = MenubarPrimitive.Portal
export const MenubarMenu = MenubarPrimitive.Menu
export const MenubarGroup = MenubarPrimitive.Group
export const MenubarRadioGroup = MenubarPrimitive.RadioGroup
export const MenubarSub = MenubarPrimitive.Sub

type GenericProps = {
  class?: string
  className?: string
  inset?: boolean
  variant?: 'default' | 'destructive'
  children?: FictNode
  [key: string]: unknown
}

export function MenubarTrigger(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <MenubarPrimitive.Trigger
      class={cn('flex cursor-default select-none items-center rounded-sm px-3 py-1.5 text-sm font-medium outline-none hover:bg-accent hover:text-accent-foreground', className)}
      {...rest}
    />
  )
}

export function MenubarContent(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <MenubarPrimitive.Content
      class={cn('z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md', className)}
      {...rest}
    />
  )
}

export function MenubarItem(props: Parameters<typeof MenubarPrimitive.Item>[0] & { inset?: boolean; variant?: 'default' | 'destructive' }) {
  const { class: classProp, className = classProp, inset, variant = 'default', ...rest } = props
  return (
    <MenubarPrimitive.Item
      data-slot='menubar-item'
      data-inset={inset}
      data-variant={variant}
      class={cn(
        'cn-menubar-item relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm select-none outline-none',
        'focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        inset && 'ps-8',
        variant === 'destructive' && 'text-destructive focus:bg-destructive/10 focus:text-destructive data-[highlighted]:bg-destructive/10',
        className,
      )}
      {...rest}
    />
  )
}

export function MenubarCheckboxItem(props: Parameters<typeof MenubarPrimitive.CheckboxItem>[0] & { inset?: boolean }) {
  const { class: classProp, className = classProp, children, inset, ...rest } = props
  return (
    <MenubarPrimitive.CheckboxItem
      data-slot='menubar-checkbox-item' data-inset={inset}
      class={cn('cn-menubar-checkbox-item group/choice relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pe-2 ps-8 text-sm select-none outline-none focus:bg-accent data-[highlighted]:bg-accent data-[disabled]:pointer-events-none data-[disabled]:opacity-50', inset && 'ps-12', className)}
      {...rest}
    >
      <MenubarPrimitive.ItemIndicator aria-hidden='true' data-slot='menubar-item-indicator' class='absolute start-2 flex size-4 items-center justify-center text-xs'>
        <span class='group-data-[state=indeterminate]/choice:hidden'>✓</span>
        <span class='hidden group-data-[state=indeterminate]/choice:inline'>−</span>
      </MenubarPrimitive.ItemIndicator>
      {children}
    </MenubarPrimitive.CheckboxItem>
  )
}

export function MenubarRadioItem(props: Parameters<typeof MenubarPrimitive.RadioItem>[0] & { inset?: boolean }) {
  const { class: classProp, className = classProp, children, inset, ...rest } = props
  return (
    <MenubarPrimitive.RadioItem
      data-slot='menubar-radio-item' data-inset={inset}
      class={cn('cn-menubar-radio-item group/choice relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pe-2 ps-8 text-sm select-none outline-none focus:bg-accent data-[highlighted]:bg-accent data-[disabled]:pointer-events-none data-[disabled]:opacity-50', inset && 'ps-12', className)}
      {...rest}
    >
      <MenubarPrimitive.ItemIndicator aria-hidden='true' data-slot='menubar-item-indicator' class='absolute start-2 flex size-4 items-center justify-center text-xs'>
        ●
      </MenubarPrimitive.ItemIndicator>
      {children}
    </MenubarPrimitive.RadioItem>
  )
}

export function MenubarSeparator(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <MenubarPrimitive.Separator class={cn('-mx-1 my-1 h-px bg-muted', className)} {...rest} />
}

export function MenubarShortcut(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span class={cn('ml-auto text-xs tracking-widest text-muted-foreground', className)} {...rest} />
}

${submenuTrigger('Menubar')}

export function MenubarSubContent(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <MenubarPrimitive.SubContent class={cn('z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg', className)} {...rest} />
}

export function MenubarLabel(props: GenericProps) {
  const { class: classProp, className = classProp, inset, ...rest } = props
  return <MenubarPrimitive.Label data-slot='menubar-label' data-inset={inset} class={cn('px-2 py-1.5 text-sm font-medium', inset && 'ps-8', className)} {...rest} />
}
`,
      },
    ],
  },
  {
    name: 'tabs',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Tabs wrappers',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: [],
    files: [
      {
        path: '{{componentsDir}}/tabs.tsx',
        content: context => `import type { FictNode } from 'fict'
import { Tabs as TabsPrimitive } from '@fictjs/radix-ui'

import { cn } from '${context.imports.cn}'

export const Tabs = TabsPrimitive.Root

type GenericProps = {
  class?: string
  className?: string
  children?: FictNode
  [key: string]: unknown
}

export function tabsListVariants({ variant = 'default', class: className }: { variant?: 'default' | 'line'; class?: string } = {}) {
  return cn(
    'inline-flex h-9 items-center justify-center text-muted-foreground data-[orientation=vertical]:h-auto data-[orientation=vertical]:flex-col',
    variant === 'default' ? 'rounded-lg bg-muted p-1' : 'gap-4 border-b bg-transparent p-0',
    className,
  )
}

export function TabsList(props: GenericProps & { variant?: 'default' | 'line' }) {
  const { class: classProp, className = classProp, variant = 'default', ...rest } = props
  return (
    <TabsPrimitive.List
      data-variant={variant}
      data-slot='tabs-list'
      class={tabsListVariants({ variant, class: className })}
      {...rest}
    />
  )
}

export function TabsTrigger(props: Parameters<typeof TabsPrimitive.Trigger>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <TabsPrimitive.Trigger
      class={cn('inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm [[data-variant=line]_&]:rounded-none [[data-variant=line]_&]:border-b-2 [[data-variant=line]_&]:border-transparent [[data-variant=line]_&]:px-0 [[data-variant=line]_&]:shadow-none [[data-variant=line]_&][data-state=active]:border-foreground', className)}
      {...rest}
    />
  )
}

export function TabsContent(props: Parameters<typeof TabsPrimitive.Content>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <TabsPrimitive.Content class={cn('mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2', className)} {...rest} />
}
`,
      },
    ],
  },
  {
    name: 'accordion',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Accordion wrappers',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: [],
    files: [
      {
        path: '{{componentsDir}}/accordion.tsx',
        content: context => `import type { FictNode } from 'fict'
import { Accordion as AccordionPrimitive } from '@fictjs/radix-ui'

import { cn } from '${context.imports.cn}'

export const Accordion = AccordionPrimitive.Root

type GenericProps = {
  class?: string
  className?: string
  children?: FictNode
  [key: string]: unknown
}

export function AccordionItem(props: Parameters<typeof AccordionPrimitive.Item>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <AccordionPrimitive.Item class={cn('border-b', className)} {...rest} />
}

export function AccordionTrigger(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <AccordionPrimitive.Trigger
      class={cn('flex flex-1 items-center justify-between py-4 font-medium transition-all hover:underline', className)}
      {...rest}
    />
  )
}

export function AccordionContent(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <AccordionPrimitive.Content class={cn('overflow-hidden text-sm', className)} {...rest} />
}
`,
      },
    ],
  },
  {
    name: 'collapsible',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Collapsible wrappers',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: [],
    files: [
      {
        path: '{{componentsDir}}/collapsible.tsx',
        content: context => `import type { FictNode } from 'fict'
import { Collapsible as CollapsiblePrimitive } from '@fictjs/radix-ui'

import { cn } from '${context.imports.cn}'

export const Collapsible = CollapsiblePrimitive.Root

type GenericProps = {
  class?: string
  className?: string
  children?: FictNode
  [key: string]: unknown
}

export function CollapsibleTrigger(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <CollapsiblePrimitive.Trigger class={cn('inline-flex items-center justify-center text-sm font-medium', className)} {...rest} />
}

export function CollapsibleContent(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <CollapsiblePrimitive.Content class={cn('overflow-hidden text-sm', className)} {...rest} />
}
`,
      },
    ],
  },
  {
    name: 'navigation-menu',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Navigation menu wrappers',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: [],
    files: [
      {
        path: '{{componentsDir}}/navigation-menu.tsx',
        content:
          context => `import type { FictNode } from 'fict'
import { NavigationMenu as NavigationMenuPrimitive } from '@fictjs/radix-ui'

import { cn } from '${context.imports.cn}'

export const NavigationMenu = NavigationMenuPrimitive.Root
export const NavigationMenuItem = NavigationMenuPrimitive.Item

type GenericProps = {
  class?: string
  className?: string
  children?: FictNode
  [key: string]: unknown
}

export function NavigationMenuList(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <NavigationMenuPrimitive.List class={cn('group flex flex-1 list-none items-center justify-center space-x-1', className)} {...rest} />
}

export function navigationMenuTriggerStyle(options: { class?: string } = {}) {
  return cn('group inline-flex h-9 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50', options.class)
}

export function NavigationMenuTrigger(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <NavigationMenuPrimitive.Trigger data-slot='navigation-menu-trigger' class={navigationMenuTriggerStyle({ class: className })} {...rest} />
}

export function NavigationMenuContent(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <NavigationMenuPrimitive.Content class={cn('left-0 top-0 w-full md:absolute md:w-auto', className)} {...rest} />
}

export function NavigationMenuLink(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <NavigationMenuPrimitive.Link class={cn('block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground', className)} {...rest} />
}

export function NavigationMenuIndicator(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <NavigationMenuPrimitive.Indicator class={cn('top-full z-[1] flex h-1.5 items-end justify-center overflow-hidden', className)} {...rest} />
}

export function NavigationMenuViewport(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <NavigationMenuPrimitive.Viewport class={cn('origin-top-center relative mt-1.5 h-[var(--radix-navigation-menu-viewport-height)] w-full overflow-hidden rounded-md border bg-popover text-popover-foreground shadow', className)} {...rest} />
}

export function NavigationMenuPositioner(props: GenericProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='navigation-menu-positioner' class={cn('absolute start-0 top-full z-50 flex w-full justify-center', className)} {...rest} />
}
`,
      },
    ],
  },
]
