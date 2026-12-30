import navigationMenuSource from '../../../templates/navigation-menu.tsx?raw'
import { componentSource, renderTarget, slottedControl } from './source-template'
import { choiceKeys, menuChoices, menuChoiceGroup, menuChoiceSurface } from './menu-selection'
import { groupSelection } from './group-selection'
import type { RegistryEntry } from '../types'

const menuCheckboxState = `const [current, change] = useControllableState<CheckState>({
    prop: () => typeof checked === 'function' ? checked() : checked,
    defaultProp: () => defaultChecked ?? false,
    onChange: next => onCheckedChange?.(next),
  })`

function menuPortal(menu: 'DropdownMenu' | 'ContextMenu' | 'Menubar', slot: string) {
  return `const InPortal = createContext(false)
type PortalProps = Parameters<typeof ${menu}Primitive.Portal>[0]
type PortalOptions = Pick<PortalProps, 'container' | 'forceMount'> & { portalled?: boolean }

function MountedContent(props: { children?: FictNode }) {
  const mounted = createSignal(false)
  onMount(() => { mounted(true) })
  return mounted() ? props.children : null
}

export function ${menu}Portal(props: PortalProps) {
  const { children, ...rest } = props
  return (
    <${menu}Primitive.Portal data-slot='${slot}-portal' {...rest}>
      <InPortal.Provider value={true}><MountedContent>{children}</MountedContent></InPortal.Provider>
    </${menu}Primitive.Portal>
  )
}

function Layer(props: PortalOptions & { children?: FictNode }) {
  const explicit = useContext(InPortal)
  if (explicit || props.portalled === false) {
    return <InPortal.Provider value={false}>{props.children}</InPortal.Provider>
  }
  return (
    <${menu}Portal container={props.container} forceMount={props.forceMount}>
      <InPortal.Provider value={false}>{props.children}</InPortal.Provider>
    </${menu}Portal>
  )
}

// A portalled descendant is outside the panel DOM, but still inside this menu.
// Scope the exception to its own ancestors so unrelated menus can still dismiss.
const Branches = createContext<readonly string[]>([])
type Direction = 'ltr' | 'rtl'
type SubmenuSide = 'left' | 'right' | 'inline-start' | 'inline-end'
type SubmenuSideProp = SubmenuSide | (() => SubmenuSide | undefined)
const RootMenu = createContext<{ close(): void; direction(): Direction${menu === 'Menubar' ? '' : '; position?: PlacementProps'} } | null>(null)

function useMenuDirection() {
  const root = useContext(RootMenu)
  const inherited = useDirection()
  return () => root?.direction() ?? inherited()
}

type Selection = { onSelect?: (event: Event) => void; closeOnSelect?: boolean; closeOnClick?: boolean }

type CheckState = boolean | 'indeterminate'
type CheckboxProps = Parameters<typeof ${menu}Primitive.CheckboxItem>[0] & Selection & {
  inset?: boolean
  defaultChecked?: CheckState
}

function useSelection(read: () => Selection) {
  const parents = useContext(Branches)
  const root = useContext(RootMenu)
  const close = () => read().closeOnSelect ?? read().closeOnClick
  return {
    // The primitive forwards closeOnSelect to MenuItemImpl. Preventing the
    // select event instead would also cancel a checkbox or radio change.
    get closeOnSelect() { return close() },
    onSelect(event: Event) {
      read().onSelect?.(event)
      if (parents.length < 2 || !root || close() === false || event.defaultPrevented) return
      // Let the primitive finish toggling before unmounting its ancestors.
      queueMicrotask(() => { if (!event.defaultPrevented) root.close() })
    },
  }
}
type ContentProps = Omit<Parameters<typeof ${menu}Primitive.Content>[0], 'side'> & { side?: SideProp }
type SubContentProps = ${menu === 'Menubar'
    ? 'Parameters<typeof MenubarPrimitive.SubContent>[0]'
    : `Omit<Parameters<typeof ${menu}Primitive.SubContent>[0], 'onSelectionChange'> & MenuChoices`}
const SubInput = createContext<{ keyboard: boolean; panel: WeakRef<HTMLElement> | null } | null>(null)
export function ${menu}Sub(props: Parameters<typeof ${menu}Primitive.Sub>[0]) {
  const input = { keyboard: false, panel: null }
  return (
    <SubInput.Provider value={input}>
      <${menu}Primitive.Sub data-slot='${slot}-sub' {...props} />
    </SubInput.Provider>
  )
}

// The primitive retries initial focus on a timer. Focus once to avoid
// undoing the first arrow key, without taking focus on pointer-opened branches.
function focusMenu(event: Event, panel = event.currentTarget) {
  if (event.defaultPrevented || !(panel instanceof HTMLElement)) return
  const first = Array.from(panel.querySelectorAll<HTMLElement>(
    '[data-menu-item]:not([data-disabled]):not([disabled]):not([aria-disabled="true"]):not([hidden])',
  )).find(item => item.closest('[role="menu"]') === panel)
  if (first) {
    event.preventDefault()
    first.focus()
  }
}

type OutsideEvents = Pick<ContentProps,
  'onInteractOutside' | 'onFocusOutside' | 'onPointerDownOutside'>

function branchEvents(id: string, props: () => OutsideEvents): OutsideEvents {
  function inside(event: { detail: { originalEvent: Event }; preventDefault(): void }) {
    const target = event.detail.originalEvent.target
    if (!(target instanceof Element)) return false
    const parents = target.closest('[data-menu-ancestors]')?.getAttribute('data-menu-ancestors')
    if (!parents?.split(' ').includes(id)) return false
    event.preventDefault()
    return true
  }
  return {
    onInteractOutside(event) { if (!inside(event)) props().onInteractOutside?.(event) },
    onFocusOutside(event) { if (!inside(event)) props().onFocusOutside?.(event) },
    onPointerDownOutside(event) { if (!inside(event)) props().onPointerDownOutside?.(event) },
  }
}

export function ${menu}Content(props: ContentProps & PortalOptions) {
  const ancestors = useContext(Branches)
  const owners = useOverlayOwners()
  const id = useId()
  const events = branchEvents(id(), () => props)
  const { portalled, container, onOpenAutoFocus, ...rest } = props
  return (
    <Layer portalled={portalled} container={container} forceMount={props.forceMount}>
      <Branches.Provider value={[...ancestors, id()]}>
        <Surface {...rest} data-overlay-owners={owners} data-menu-ancestors={ancestors.join(' ')} {...events}
          onOpenAutoFocus={event => {
            onOpenAutoFocus?.(event)
            focusMenu(event)
          }}
        />
      </Branches.Provider>
    </Layer>
  )
}

export function ${menu}SubContent(props: Omit<SubContentProps, 'side'> & PortalOptions & { side?: SubmenuSideProp }) {
  const direction = useMenuDirection()
  const input = useContext(SubInput)
  const ancestors = useContext(Branches)
  const owners = useOverlayOwners()
  const id = useId()
  const events = branchEvents(id(), () => props)
  const { portalled, container, onOpenAutoFocus, ...rest } = props
  return (
    <Layer portalled={portalled} container={container} forceMount={props.forceMount}>
      <Branches.Provider value={[...ancestors, id()]}>
        <SubSurface {...rest} side={resolveSide(props.side, direction())} data-overlay-owners={owners} data-menu-ancestors={ancestors.join(' ')} {...events}
          onOpenAutoFocus={event => {
            onOpenAutoFocus?.(event)
            if (input && event.currentTarget instanceof HTMLElement) input.panel = new WeakRef(event.currentTarget)
            if (input?.keyboard) {
              input.keyboard = false
              focusMenu(event)
            }
          }}
        />
      </Branches.Provider>
    </Layer>
  )
}`
}

function actionItem(menu: 'DropdownMenu' | 'ContextMenu', slot: string) {
  return `export function ${menu}Item(props: Parameters<typeof ${menu}Primitive.Item>[0] & Selection & RenderTarget & {
  inset?: boolean
  variant?: 'default' | 'destructive'
  isDisabled?: boolean
  onAction?: () => void
  href?: string
  target?: string
  rel?: string
}) {
  const choice = useChoice(() => props)
  const selection = useSelection(() => ({
    onSelect: props.onSelect,
    closeOnSelect: props.closeOnSelect,
    closeOnClick: props.closeOnClick ?? (choice.mode() === 'multiple' ? false : undefined),
  }))
  const {
    render, asChild, children, class: classProp, className = classProp, inset, variant = 'default',
    closeOnClick, isDisabled, disabled, onAction, href, target, rel, ...rest
  } = props
  const link = !asChild && href != null && render == null
  return (
    <${menu}Primitive.Item
      data-slot='${slot}-item'
      asChild={asChild || render != null || link}
      disabled={choice.disabled}
      role={choice.role()}
      aria-checked={choice.checked()}
      data-state={choice.checked() == null ? undefined : choice.checked() ? 'checked' : 'unchecked'}
      data-inset={inset}
      data-variant={variant}
      class={cn(
        'group/${slot}-item relative flex cursor-default items-center select-none outline-none', 'cn-${slot}-item gap-2 rounded-sm px-2 py-1.5 text-sm',
        'focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        (inset || choice.mode() !== 'none') && 'ps-8',
        variant === 'destructive' && 'text-destructive focus:bg-destructive/10 focus:text-destructive data-[highlighted]:bg-destructive/10',
        className,
      )}
      {...rest}
      {...selection}
      onSelect={event => {
        selection.onSelect(event)
        if (event.defaultPrevented) return
        choice.toggle()
        onAction?.()
      }}
    >
      {renderChild(link ? <a href={choice.disabled() ? undefined : href} target={target} rel={rel} /> : render, () =>
        asChild || choice.mode() === 'none' ? children : (
          <>
            {choice.checked() && <CheckIcon aria-hidden="true" class="absolute start-2 size-4" />}
            {children}
          </>
        )
      )}
    </${menu}Primitive.Item>
  )
}`
}

function submenuTrigger(menu: 'DropdownMenu' | 'ContextMenu' | 'Menubar') {
  const slot = menu === 'Menubar' ? 'menubar' : menu === 'DropdownMenu' ? 'dropdown-menu' : 'context-menu'
  return `export function ${menu}SubTrigger(props: Parameters<typeof ${menu}Primitive.SubTrigger>[0] & { inset?: boolean }) {
  const input = useContext(SubInput)
  const direction = useMenuDirection()
  const { class: classProp, className = classProp, inset, onKeyDown, onPointerMove, onSelect, children, ...rest } = props
  return (
    <${menu}Primitive.SubTrigger
      data-slot='${slot}-sub-trigger'
      data-inset={inset}
      class={cn('flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent data-[state=open]:bg-accent', inset && 'ps-8', 'cn-${slot}-sub-trigger', className)}
      onKeyDown={event => {
        onKeyDown?.(event)
        if (!input || event.defaultPrevented) return
        const openKey = direction() === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
        input.keyboard = event.key === 'Enter' || event.key === ' ' || event.key === openKey
        // Hover may already have mounted the panel, so no new focus event
        // will run when the user switches from pointer to keyboard.
        const panel = input.panel?.deref()
        if (input.keyboard && panel?.isConnected && event.currentTarget.getAttribute('aria-expanded') === 'true') {
          input.keyboard = false
          focusMenu(event, panel)
        }
      }}
      onPointerMove={event => {
        if (input) input.keyboard = false
        onPointerMove?.(event)
      }}
      onSelect={event => {
        if (input) input.keyboard = false
        onSelect?.(event)
        // Pointer movement can already have opened this branch before the click.
        const trigger = event.currentTarget as HTMLElement | null
        if (trigger?.getAttribute('aria-expanded') === 'true') event.preventDefault()
      }}
      {...rest}
    >
      {children}
      {!props.asChild && (
        <ChevronRightIcon class='ms-auto size-4 shrink-0 rtl:rotate-180' />
      )}
    </${menu}Primitive.SubTrigger>
  )
}`
}

export const navigationComponentRegistry: RegistryEntry[] = [
  {
    name: 'dropdown-menu',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Dropdown menu wrappers',
    dependencies: ['@fictjs/radix-ui', '@fictjs/id'],
    registryDependencies: ['component-icons', 'separator', 'direction', 'aria-selection', 'overlay-branches'],
    files: [
      {
        path: '{{componentsDir}}/dropdown-menu.tsx',
        content:
          context => `import { createContext, onDestroy, onMount, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { useId } from '@fictjs/id'
import { useControllableState } from '@fictjs/radix-ui/internal'
import { DropdownMenu as DropdownMenuPrimitive } from '@fictjs/radix-ui'
import { CheckIcon, ChevronRightIcon, MinusIcon } from '${context.aliasFor(context.config.libDir + '/component-icons')}'

import { overlayPosition, resolveSide, useDirection, useRootDirection, type PlacementProps, type SideProp } from '${context.uiImport('direction')}'
import { useOverlayOwners } from '${context.aliasFor(context.config.libDir + '/primitives/overlay-branches')}'
import { cn } from '${context.imports.cn}'
import { createKeySelection, type KeySelectionOptions } from '${context.aliasFor(context.config.libDir + '/primitives/aria-selection')}'

${menuChoices}

${renderTarget}

export function DropdownMenu(props: Parameters<typeof DropdownMenuPrimitive.Root>[0] & MenuChoices & PlacementProps) {
  const choices = useChoices(() => props)
  const { open, defaultOpen, onOpenChange, placement, offset, crossOffset, class: classProp, className, ${choiceKeys}, ...rest } = props
  const [current, change] = useControllableState<boolean>({
    prop: () => typeof open === 'function' ? open() : open,
    defaultProp: () => (typeof defaultOpen === 'function' ? defaultOpen() : defaultOpen) ?? false,
    onChange: next => onOpenChange?.(next),
  })
  const direction = useRootDirection(() => props.dir)
  return (
    <RootMenu.Provider value={{ direction, position: props, close: () => change(false) }}>
      <Branches.Provider value={[]}>
        <Choices.Provider value={choices}>
          <DropdownMenuPrimitive.Root data-slot='dropdown-menu' {...rest} dir={direction()} open={current()} onOpenChange={change} />
        </Choices.Provider>
      </Branches.Provider>
    </RootMenu.Provider>
  )
}
export const DropdownMenuRadio = DropdownMenuRadioGroup
export function DropdownMenuRadioGroup(props: Parameters<typeof DropdownMenuPrimitive.RadioGroup>[0]) {
  return <DropdownMenuPrimitive.RadioGroup data-slot='dropdown-menu-radio-group' {...props} />
}
${menuChoiceGroup('DropdownMenu', 'dropdown-menu')}
${menuPortal('DropdownMenu', 'dropdown-menu')}

${slottedControl('DropdownMenuTrigger', 'DropdownMenuPrimitive.Trigger', 'dropdown-menu-trigger', 'useMenuDirection')}

function Surface(props: ContentProps) {
  const direction = useMenuDirection()
  const options = useContext(RootMenu)?.position
  const { side, class: classProp, className = classProp, ...rest } = props
  const position = overlayPosition(options, side, direction(), undefined, props, { align: 'start' })
  return (
    <DropdownMenuPrimitive.Content
      data-slot='dropdown-menu-content'
      side={position.side} align={position.align} dir={position.dir}
      sideOffset={position.sideOffset} alignOffset={position.alignOffset}
      class={cn('z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md', 'cn-dropdown-menu-content', options?.className ?? options?.class, className)}
      {...rest} {...position.adjustment}
    />
  )
}

${actionItem('DropdownMenu', 'dropdown-menu')}

export function DropdownMenuCheckboxItem(props: CheckboxProps) {
  const selection = useSelection(() => props)
  const { class: classProp, className = classProp, children, inset, checked, defaultChecked, onCheckedChange, closeOnClick, ...rest } = props
  ${menuCheckboxState}
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot='dropdown-menu-checkbox-item' data-inset={inset}
      class={cn('group/choice relative flex cursor-default items-center select-none outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50', 'cn-dropdown-menu-checkbox-item gap-2 rounded-sm py-1.5 pe-2 ps-8 text-sm focus:bg-accent data-[highlighted]:bg-accent', inset && 'ps-12', className)}
      {...rest}
      checked={current()}
      onCheckedChange={change}
      {...selection}
    >
      <DropdownMenuPrimitive.ItemIndicator aria-hidden='true' data-slot='dropdown-menu-checkbox-item-indicator' class={cn('absolute flex size-4 items-center justify-center text-xs', 'cn-dropdown-menu-item-indicator start-2')}>
        <CheckIcon class='size-4 group-data-[state=indeterminate]/choice:hidden' />
        <MinusIcon class='hidden size-4 group-data-[state=indeterminate]/choice:inline' />
      </DropdownMenuPrimitive.ItemIndicator>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

export function DropdownMenuRadioItem(props: Parameters<typeof DropdownMenuPrimitive.RadioItem>[0] & Selection & { inset?: boolean }) {
  const selection = useSelection(() => props)
  const { class: classProp, className = classProp, children, inset, closeOnClick, ...rest } = props
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot='dropdown-menu-radio-item' data-inset={inset}
      class={cn('group/choice relative flex cursor-default items-center select-none outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50', 'cn-dropdown-menu-radio-item gap-2 rounded-sm py-1.5 pe-2 ps-8 text-sm focus:bg-accent data-[highlighted]:bg-accent', inset && 'ps-12', className)}
      {...rest}
      {...selection}
    >
      <DropdownMenuPrimitive.ItemIndicator aria-hidden='true' data-slot='dropdown-menu-radio-item-indicator' class={cn('absolute flex size-4 items-center justify-center text-xs', 'cn-dropdown-menu-item-indicator start-2')}>
        <CheckIcon class='size-4' />
      </DropdownMenuPrimitive.ItemIndicator>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
}

export function DropdownMenuLabel(props: Parameters<typeof DropdownMenuPrimitive.Label>[0] & { inset?: boolean }) {
  const { class: classProp, className = classProp, inset, ...rest } = props
  return <DropdownMenuPrimitive.Label data-slot='dropdown-menu-label' data-inset={inset} class={cn('px-2 py-1.5 text-sm font-semibold', inset && 'ps-8', 'cn-dropdown-menu-label', className)} {...rest} />
}

export function DropdownMenuSeparator(props: Parameters<typeof DropdownMenuPrimitive.Separator>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <DropdownMenuPrimitive.Separator data-slot='dropdown-menu-separator' class={cn('-mx-1 my-1 h-px bg-muted', 'cn-dropdown-menu-separator', className)} {...rest} />
}

export function DropdownMenuShortcut(props: JSX.IntrinsicElements['span']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span data-slot='dropdown-menu-shortcut' class={cn('ms-auto text-xs tracking-widest text-muted-foreground', 'cn-dropdown-menu-shortcut', className)} {...rest} />
}

${submenuTrigger('DropdownMenu')}

${menuChoiceSurface('DropdownMenu', 'dropdown-menu')}
`,
      },
    ],
  },
  {
    name: 'context-menu',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Context menu wrappers',
    dependencies: ['@fictjs/radix-ui', '@fictjs/id'],
    registryDependencies: ['component-icons', 'separator', 'direction', 'aria-selection', 'overlay-branches'],
    files: [
      {
        path: '{{componentsDir}}/context-menu.tsx',
        content: context => `import { createContext, onDestroy, onMount, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { useId } from '@fictjs/id'
import { useControllableState } from '@fictjs/radix-ui/internal'
import { ContextMenu as ContextMenuPrimitive } from '@fictjs/radix-ui'
import { CheckIcon, ChevronRightIcon, MinusIcon } from '${context.aliasFor(context.config.libDir + '/component-icons')}'

import { overlayPosition, resolveSide, useDirection, useRootDirection, type PlacementProps, type SideProp } from '${context.uiImport('direction')}'
import { useOverlayOwners } from '${context.aliasFor(context.config.libDir + '/primitives/overlay-branches')}'
import { cn } from '${context.imports.cn}'
import { createKeySelection, type KeySelectionOptions } from '${context.aliasFor(context.config.libDir + '/primitives/aria-selection')}'

${menuChoices}

${renderTarget}

export function ContextMenu(props: Parameters<typeof ContextMenuPrimitive.Root>[0] & MenuChoices & PlacementProps) {
  const choices = useChoices(() => props)
  const { open, defaultOpen, onOpenChange, placement, offset, crossOffset, class: classProp, className, ${choiceKeys}, ...rest } = props
  const [current, change] = useControllableState<boolean>({
    prop: () => typeof open === 'function' ? open() : open,
    defaultProp: () => (typeof defaultOpen === 'function' ? defaultOpen() : defaultOpen) ?? false,
    onChange: next => onOpenChange?.(next),
  })
  const direction = useRootDirection(() => props.dir)
  return (
    <RootMenu.Provider value={{ direction, position: props, close: () => change(false) }}>
      <Branches.Provider value={[]}>
        <Choices.Provider value={choices}>
          <ContextMenuPrimitive.Root data-slot='context-menu' {...rest} dir={direction()} open={current()} onOpenChange={change} />
        </Choices.Provider>
      </Branches.Provider>
    </RootMenu.Provider>
  )
}
${menuPortal('ContextMenu', 'context-menu')}
export function ContextMenuTrigger(props: Parameters<typeof ContextMenuPrimitive.Trigger>[0]) {
  const direction = useMenuDirection()
  return <ContextMenuPrimitive.Trigger data-slot='context-menu-trigger' dir={direction()} {...props} />
}
${menuChoiceGroup('ContextMenu', 'context-menu')}
export function ContextMenuRadioGroup(props: Parameters<typeof ContextMenuPrimitive.RadioGroup>[0]) {
  return <ContextMenuPrimitive.RadioGroup data-slot='context-menu-radio-group' {...props} />
}

function Surface(props: ContentProps) {
  const direction = useMenuDirection()
  const options = useContext(RootMenu)?.position
  const { side, class: classProp, className = classProp, ...rest } = props
  const position = overlayPosition(options, side, direction(), undefined, props, { align: 'start', side: 'right' })
  return (
    <ContextMenuPrimitive.Content
      data-slot='context-menu-content'
      side={position.side} align={position.align} dir={position.dir}
      sideOffset={position.sideOffset} alignOffset={position.alignOffset}
      class={cn('z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md', 'cn-context-menu-content', options?.className ?? options?.class, className)}
      {...rest} {...position.adjustment}
    />
  )
}

${actionItem('ContextMenu', 'context-menu')}

export function ContextMenuCheckboxItem(props: CheckboxProps) {
  const selection = useSelection(() => props)
  const { class: classProp, className = classProp, children, inset, checked, defaultChecked, onCheckedChange, closeOnClick, ...rest } = props
  ${menuCheckboxState}
  return (
    <ContextMenuPrimitive.CheckboxItem
      data-slot='context-menu-checkbox-item' data-inset={inset}
      class={cn('group/choice relative flex cursor-default items-center select-none outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50', 'cn-context-menu-checkbox-item gap-2 rounded-sm py-1.5 pe-2 ps-8 text-sm focus:bg-accent data-[highlighted]:bg-accent', inset && 'ps-12', className)}
      {...rest}
      checked={current()}
      onCheckedChange={change}
      {...selection}
    >
      <ContextMenuPrimitive.ItemIndicator aria-hidden='true' data-slot='context-menu-checkbox-item-indicator' class={cn('absolute flex size-4 items-center justify-center text-xs', 'cn-context-menu-item-indicator start-2')}>
        <CheckIcon class='size-4 group-data-[state=indeterminate]/choice:hidden' />
        <MinusIcon class='hidden size-4 group-data-[state=indeterminate]/choice:inline' />
      </ContextMenuPrimitive.ItemIndicator>
      {children}
    </ContextMenuPrimitive.CheckboxItem>
  )
}

export function ContextMenuRadioItem(props: Parameters<typeof ContextMenuPrimitive.RadioItem>[0] & Selection & { inset?: boolean }) {
  const selection = useSelection(() => props)
  const { class: classProp, className = classProp, children, inset, closeOnClick, ...rest } = props
  return (
    <ContextMenuPrimitive.RadioItem
      data-slot='context-menu-radio-item' data-inset={inset}
      class={cn('group/choice relative flex cursor-default items-center select-none outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50', 'cn-context-menu-radio-item gap-2 rounded-sm py-1.5 pe-2 ps-8 text-sm focus:bg-accent data-[highlighted]:bg-accent', inset && 'ps-12', className)}
      {...rest}
      {...selection}
    >
      <ContextMenuPrimitive.ItemIndicator aria-hidden='true' data-slot='context-menu-radio-item-indicator' class={cn('absolute flex size-4 items-center justify-center text-xs', 'cn-context-menu-item-indicator start-2')}>
        <CheckIcon class='size-4' />
      </ContextMenuPrimitive.ItemIndicator>
      {children}
    </ContextMenuPrimitive.RadioItem>
  )
}

export function ContextMenuLabel(props: Parameters<typeof ContextMenuPrimitive.Label>[0] & { inset?: boolean }) {
  const { class: classProp, className = classProp, inset, ...rest } = props
  return <ContextMenuPrimitive.Label data-slot='context-menu-label' data-inset={inset} class={cn('px-2 py-1.5 text-sm font-semibold', inset && 'ps-8', 'cn-context-menu-label', className)} {...rest} />
}

export function ContextMenuSeparator(props: Parameters<typeof ContextMenuPrimitive.Separator>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <ContextMenuPrimitive.Separator data-slot='context-menu-separator' class={cn('-mx-1 my-1 h-px bg-muted', 'cn-context-menu-separator', className)} {...rest} />
}

export function ContextMenuShortcut(props: JSX.IntrinsicElements['span']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span data-slot='context-menu-shortcut' class={cn('ms-auto text-xs tracking-widest text-muted-foreground', 'cn-context-menu-shortcut', className)} {...rest} />
}

${submenuTrigger('ContextMenu')}

${menuChoiceSurface('ContextMenu', 'context-menu')}
`,
      },
    ],
  },
  {
    name: 'menubar',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Menubar wrappers',
    dependencies: ['@fictjs/radix-ui', '@fictjs/id'],
    registryDependencies: ['component-icons', 'direction', 'overlay-branches'],
    files: [
      {
        path: '{{componentsDir}}/menubar.tsx',
        content: context => `import { createContext, onMount, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { useId } from '@fictjs/id'
import { useControllableState } from '@fictjs/radix-ui/internal'
import { Menubar as MenubarPrimitive } from '@fictjs/radix-ui'
import { CheckIcon, ChevronRightIcon, MinusIcon } from '${context.aliasFor(context.config.libDir + '/component-icons')}'

import { resolveSide, useDirection, useRootDirection, type SideProp } from '${context.uiImport('direction')}'
import { useOverlayOwners } from '${context.aliasFor(context.config.libDir + '/primitives/overlay-branches')}'
import { cn } from '${context.imports.cn}'

export function Menubar(props: Parameters<typeof MenubarPrimitive.Root>[0]) {
  const { class: classProp, className = classProp, value, defaultValue, onValueChange, ...rest } = props
  const [current, change] = useControllableState<string | null>({
    prop: () => typeof value === 'function' ? value() : value,
    defaultProp: () => (typeof defaultValue === 'function' ? defaultValue() : defaultValue) ?? null,
    onChange: next => onValueChange?.(next),
  })
  const direction = useRootDirection(() => props.dir)
  return (
    <RootMenu.Provider value={{ direction, close: () => change(null) }}>
      <Branches.Provider value={[]}>
        <MenubarPrimitive.Root
          data-slot='menubar'
          class={cn('flex h-9 items-center gap-1 rounded-md border bg-background p-1 shadow-sm', 'cn-menubar', className)}
          {...rest} dir={direction()} {...{ 'attr:dir': direction() }}
          value={current()} onValueChange={change}
        />
      </Branches.Provider>
    </RootMenu.Provider>
  )
}
${menuPortal('Menubar', 'menubar')}
export function MenubarMenu(props: Parameters<typeof MenubarPrimitive.Menu>[0]) {
  return <MenubarPrimitive.Menu data-slot='menubar-menu' {...props} />
}
export function MenubarGroup(props: Parameters<typeof MenubarPrimitive.Group>[0]) {
  return <MenubarPrimitive.Group data-slot='menubar-group' {...props} />
}
export function MenubarRadioGroup(props: Parameters<typeof MenubarPrimitive.RadioGroup>[0]) {
  return <MenubarPrimitive.RadioGroup data-slot='menubar-radio-group' {...props} />
}

export function MenubarTrigger(props: Parameters<typeof MenubarPrimitive.Trigger>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <MenubarPrimitive.Trigger data-slot='menubar-trigger'
      class={cn('flex cursor-default select-none items-center rounded-sm px-3 py-1.5 text-sm font-medium outline-none hover:bg-accent hover:text-accent-foreground', 'cn-menubar-trigger', className)}
      {...rest}
    />
  )
}

function Surface(props: ContentProps) {
  const direction = useMenuDirection()
  const { side, class: classProp, className = classProp, ...rest } = props
  return (
    <MenubarPrimitive.Content
      data-slot='menubar-content'
      side={resolveSide(side, direction())}
      class={cn('z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md', 'cn-menubar-content', className)}
      {...rest}
    />
  )
}

export function MenubarItem(props: Parameters<typeof MenubarPrimitive.Item>[0] & Selection & { inset?: boolean; variant?: 'default' | 'destructive' }) {
  const selection = useSelection(() => props)
  const { class: classProp, className = classProp, inset, variant = 'default', closeOnClick, ...rest } = props
  return (
    <MenubarPrimitive.Item
      data-slot='menubar-item'
      data-inset={inset}
      data-variant={variant}
      class={cn(
        'group/menubar-item relative flex cursor-default items-center select-none outline-none', 'cn-menubar-item gap-2 rounded-sm px-2 py-1.5 text-sm',
        'focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        inset && 'ps-8',
        variant === 'destructive' && 'text-destructive focus:bg-destructive/10 focus:text-destructive data-[highlighted]:bg-destructive/10',
        className,
      )}
      {...rest}
      {...selection}
    />
  )
}

export function MenubarCheckboxItem(props: CheckboxProps) {
  const selection = useSelection(() => props)
  const { class: classProp, className = classProp, children, inset, checked, defaultChecked, onCheckedChange, closeOnClick, ...rest } = props
  ${menuCheckboxState}
  return (
    <MenubarPrimitive.CheckboxItem
      data-slot='menubar-checkbox-item' data-inset={inset}
      class={cn('group/choice relative flex cursor-default items-center select-none outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50', 'cn-menubar-checkbox-item gap-2 rounded-sm py-1.5 pe-2 ps-8 text-sm focus:bg-accent data-[highlighted]:bg-accent', inset && 'ps-12', className)}
      {...rest}
      checked={current()}
      onCheckedChange={change}
      {...selection}
    >
      <MenubarPrimitive.ItemIndicator aria-hidden='true' data-slot='menubar-item-indicator' class={cn('absolute start-2 flex size-4 items-center justify-center text-xs', 'cn-menubar-checkbox-item-indicator')}>
        <CheckIcon class='size-4 group-data-[state=indeterminate]/choice:hidden' />
        <MinusIcon class='hidden size-4 group-data-[state=indeterminate]/choice:inline' />
      </MenubarPrimitive.ItemIndicator>
      {children}
    </MenubarPrimitive.CheckboxItem>
  )
}

export function MenubarRadioItem(props: Parameters<typeof MenubarPrimitive.RadioItem>[0] & Selection & { inset?: boolean }) {
  const selection = useSelection(() => props)
  const { class: classProp, className = classProp, children, inset, closeOnClick, ...rest } = props
  return (
    <MenubarPrimitive.RadioItem
      data-slot='menubar-radio-item' data-inset={inset}
      class={cn('group/choice relative flex cursor-default items-center select-none outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50', 'cn-menubar-radio-item gap-2 rounded-sm py-1.5 pe-2 ps-8 text-sm focus:bg-accent data-[highlighted]:bg-accent', inset && 'ps-12', className)}
      {...rest}
      {...selection}
    >
      <MenubarPrimitive.ItemIndicator aria-hidden='true' data-slot='menubar-item-indicator' class={cn('absolute start-2 flex size-4 items-center justify-center text-xs', 'cn-menubar-radio-item-indicator')}>
        <CheckIcon class='size-4' />
      </MenubarPrimitive.ItemIndicator>
      {children}
    </MenubarPrimitive.RadioItem>
  )
}

export function MenubarSeparator(props: Parameters<typeof MenubarPrimitive.Separator>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <MenubarPrimitive.Separator data-slot='menubar-separator' class={cn('-mx-1 my-1 h-px bg-muted', 'cn-menubar-separator', className)} {...rest} />
}

export function MenubarShortcut(props: JSX.IntrinsicElements['span']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span data-slot='menubar-shortcut' class={cn('ms-auto text-xs tracking-widest text-muted-foreground', 'cn-menubar-shortcut', className)} {...rest} />
}

${submenuTrigger('Menubar')}

function SubSurface(props: SubContentProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <MenubarPrimitive.SubContent data-slot='menubar-sub-content' class={cn('z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg', 'cn-menubar-sub-content', className)} {...rest} />
}

export function MenubarLabel(props: Parameters<typeof MenubarPrimitive.Label>[0] & { inset?: boolean }) {
  const { class: classProp, className = classProp, inset, ...rest } = props
  return <MenubarPrimitive.Label data-slot='menubar-label' data-inset={inset} class={cn('px-2 py-1.5 text-sm font-medium', inset && 'ps-8', 'cn-menubar-label', className)} {...rest} />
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
    registryDependencies: ['direction'],
    files: [
      {
        path: '{{componentsDir}}/tabs.tsx',
        content: context => `import { Tabs as TabsPrimitive } from '@fictjs/radix-ui'

import { cn } from '${context.imports.cn}'
import { useRootDirection } from '${context.uiImport('direction')}'

type RootProps = Parameters<typeof TabsPrimitive.Root>[0]
type TabsProps = Omit<RootProps, 'onSelectionChange'> & {
  selectedKey?: RootProps['value']
  defaultSelectedKey?: RootProps['defaultValue']
  onSelectionChange?: RootProps['onValueChange']
}
type KeyedTab = { value: string; id?: string } | { id: string; value?: string }

export function Tabs(props: TabsProps) {
  const direction = useRootDirection(() => props.dir)
  const {
    class: classProp, className = classProp, selectedKey, defaultSelectedKey, onSelectionChange,
    value, defaultValue, onValueChange, ...rest
  } = props
  return <TabsPrimitive.Root data-slot='tabs'
    value={value ?? selectedKey} defaultValue={defaultValue ?? defaultSelectedKey}
    onValueChange={onValueChange ?? onSelectionChange}
    class={cn('group/tabs flex data-[orientation=horizontal]:flex-col data-[orientation=vertical]:gap-3', 'cn-tabs', className)} {...rest} dir={direction()} />
}

type TabsListProps = Parameters<typeof TabsPrimitive.List>[0] & {
  asChild?: boolean
  variant?: 'default' | 'line'
}

export function tabsListVariants({ variant = 'default', class: classProp, className }: Pick<TabsListProps, 'variant' | 'class' | 'className'> = {}) {
  return cn(
    'group/tabs-list inline-flex h-9 w-fit items-center justify-center text-muted-foreground aria-[orientation=vertical]:h-auto aria-[orientation=vertical]:flex-col aria-[orientation=vertical]:items-stretch',
    'cn-tabs-list',
    variant === 'default' ? 'cn-tabs-list-variant-default rounded-lg bg-muted p-1' : 'cn-tabs-list-variant-line gap-4 border-b bg-transparent p-0 aria-[orientation=vertical]:border-b-0 aria-[orientation=vertical]:border-e',
    className ?? classProp,
  )
}

export function TabsList(props: TabsListProps) {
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

type TriggerProps = Parameters<typeof TabsPrimitive.Trigger>[0]
export function TabsTrigger(props: Omit<TriggerProps, 'id' | 'value'> & KeyedTab & { isDisabled?: TriggerProps['disabled'] }) {
  const { class: classProp, className = classProp, id, value, disabled, isDisabled, ...rest } = props
  return (
    <TabsPrimitive.Trigger data-slot='tabs-trigger' value={value ?? id!} disabled={disabled ?? isDisabled}
      class={cn('inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm [[data-variant=line]_&]:rounded-none [[data-variant=line]_&]:border-b-2 [[data-variant=line]_&]:border-transparent [[data-variant=line]_&]:px-0 [[data-variant=line]_&]:shadow-none [[data-variant=line]_&][data-state=active]:border-foreground group-aria-[orientation=vertical]/tabs-list:justify-start [[aria-orientation=vertical][data-variant=line]_&]:border-b-0 [[aria-orientation=vertical][data-variant=line]_&]:border-e-2', 'cn-tabs-trigger', className)}
      {...rest}
    />
  )
}

export function TabsContent(props: Omit<Parameters<typeof TabsPrimitive.Content>[0], 'id' | 'value'> & KeyedTab) {
  const { class: classProp, className = classProp, id, value, ...rest } = props
  return <TabsPrimitive.Content data-slot='tabs-content' value={value ?? id!} class={cn('mt-2 min-w-0 flex-1 ring-offset-background data-[orientation=vertical]:mt-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2', 'cn-tabs-content', className)} {...rest} />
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
    registryDependencies: ['component-icons', 'direction'],
    files: [
      {
        path: '{{componentsDir}}/accordion.tsx',
        content: context => `import { Accordion as AccordionPrimitive } from '@fictjs/radix-ui'
import { ChevronDownIcon, ChevronUpIcon } from '${context.aliasFor(context.config.libDir + '/component-icons')}'

import { cn } from '${context.imports.cn}'
import { useRootDirection } from '${context.uiImport('direction')}'

type NativeProps = Parameters<typeof AccordionPrimitive.Root>[0]
${groupSelection('Accordion')}

export function Accordion(props: SelectionProps) {
  const direction = useRootDirection(() => props.dir)
  const mode = selection(props)
  const { class: classProp, className = classProp, type, multiple, value, defaultValue, onValueChange,
    allowsMultipleExpanded, expandedKeys, defaultExpandedKeys, onExpandedChange, disabled, isDisabled, ...rest } = props
  // Accordion consumes dir for arrow keys. Bind the HTML attribute separately
  // so text, logical spacing and keyboard movement agree in SSR and the browser.
  return (
    <AccordionPrimitive.Root
      data-slot='accordion' disabled={disabled ?? isDisabled}
      class={cn('flex w-full flex-col', 'cn-accordion', className)}
      {...rest} {...mode} dir={direction()} {...{ 'attr:dir': direction() }}
    />
  )
}

type SlotProps = { asChild?: boolean }

type ItemProps = Omit<Parameters<typeof AccordionPrimitive.Item>[0], 'value' | 'id'> & KeyedItem & {
  isDisabled?: NativeProps['disabled']
}
export function AccordionItem(props: ItemProps) {
  const { class: classProp, className = classProp, value, disabled, isDisabled, ...rest } = props
  return <AccordionPrimitive.Item value={value ?? props.id!} disabled={disabled ?? isDisabled} data-slot='accordion-item' class={cn('border-b', 'cn-accordion-item', className)} {...rest} />
}

export function AccordionTrigger(props: Parameters<typeof AccordionPrimitive.Trigger>[0] & SlotProps) {
  const { class: classProp, className = classProp, children, ...rest } = props
  const styles = cn('group/accordion-trigger flex flex-1 items-start justify-between gap-4 rounded-md py-4 text-start font-medium transition-all hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50', 'cn-accordion-trigger', className)
  return (
    <AccordionPrimitive.Header class='flex'>
      {props.asChild ? (
        <AccordionPrimitive.Trigger data-slot='accordion-trigger' class={styles} {...rest}>{children}</AccordionPrimitive.Trigger>
      ) : (
        <AccordionPrimitive.Trigger data-slot='accordion-trigger' class={styles} {...rest}>
          {children}
          <ChevronDownIcon data-slot='accordion-trigger-icon' class='mt-0.5 size-4 shrink-0 group-aria-expanded/accordion-trigger:hidden' />
          <ChevronUpIcon data-slot='accordion-trigger-icon' class='mt-0.5 hidden size-4 shrink-0 group-aria-expanded/accordion-trigger:inline' />
        </AccordionPrimitive.Trigger>
      )}
    </AccordionPrimitive.Header>
  )
}

export function AccordionContent(props: Parameters<typeof AccordionPrimitive.Content>[0] & SlotProps) {
  const { class: classProp, className = classProp, children, ...rest } = props
  if (props.asChild) {
    return <AccordionPrimitive.Content data-slot='accordion-content' class={cn('overflow-hidden text-sm', 'cn-accordion-content', className)} {...rest}>{children}</AccordionPrimitive.Content>
  }
  return (
    <AccordionPrimitive.Content data-slot='accordion-content' class={cn('overflow-hidden text-sm', 'cn-accordion-content')} {...rest}>
      <div data-slot='accordion-content-inner' class={cn('pb-4 [&_a]:underline [&_a]:underline-offset-3 [&_p:not(:last-child)]:mb-4', 'cn-accordion-content-inner', className)}>
        {children}
      </div>
    </AccordionPrimitive.Content>
  )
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
        content: context => `import { Collapsible as CollapsiblePrimitive, Slot } from '@fictjs/radix-ui'

import { cn } from '${context.imports.cn}'

${renderTarget}

type SlotProps = RenderTarget & { asChild?: boolean }

type RootProps = Parameters<typeof CollapsiblePrimitive.Root>[0]
type CollapsibleProps = RootProps & SlotProps & {
  isExpanded?: RootProps['open']
  defaultExpanded?: RootProps['defaultOpen']
  onExpandedChange?: RootProps['onOpenChange']
  isDisabled?: RootProps['disabled']
}

export function Collapsible(props: CollapsibleProps) {
  const {
    asChild, render, children, isExpanded, defaultExpanded, onExpandedChange, isDisabled,
    open, defaultOpen, onOpenChange, disabled, ...rest
  } = props
  const host = { asChild: asChild || render != null }
  return (
    <CollapsiblePrimitive.Root
      data-slot='collapsible' {...host} {...rest}
      open={open ?? isExpanded} defaultOpen={defaultOpen ?? defaultExpanded}
      onOpenChange={onOpenChange ?? onExpandedChange} disabled={disabled ?? isDisabled}
    >
      {renderChild(render, () => children)}
    </CollapsiblePrimitive.Root>
  )
}

export function CollapsibleTrigger(props: Parameters<typeof CollapsiblePrimitive.Trigger>[0] & SlotProps) {
  const { asChild, render, children, class: classProp, className = classProp, ...rest } = props
  const host = { asChild: asChild || render != null }
  return (
    <CollapsiblePrimitive.Trigger
      data-slot='collapsible-trigger' {...host}
      class={cn('inline-flex items-center justify-center text-sm font-medium', className)} {...rest}
    >
      {renderChild(render, () => children)}
    </CollapsiblePrimitive.Trigger>
  )
}

type ContentProps = Parameters<typeof CollapsiblePrimitive.Content>[0] & SlotProps & { keepMounted?: boolean }

// The primitive supplies no children while closed. Keep the slot itself
// present so it can discover a replacement even when initially collapsed.
function PanelSlot(props: Parameters<typeof Slot.Root>[0] & { persist?: boolean; 'data-state'?: string }) {
  const { persist, ...rest } = props
  if (!persist && props['data-state'] !== 'open') return null
  return <Slot.Root {...rest} />
}

export function CollapsibleContent(props: ContentProps) {
  const { asChild, render, children, class: classProp, className = classProp, keepMounted, forceMount, ...rest } = props
  const styles = cn('overflow-hidden text-sm', keepMounted && 'data-[state=closed]:hidden', className)
  if (asChild || render != null) {
    const host = { asChild: true }
    const persist = keepMounted || (typeof forceMount === 'function' ? forceMount() : forceMount)
    return (
      <CollapsiblePrimitive.Content {...host} data-slot='collapsible-content' forceMount class={styles} {...rest}>
        <PanelSlot persist={persist}>{renderChild(render, () => children)}</PanelSlot>
      </CollapsiblePrimitive.Content>
    )
  }
  return (
    <CollapsiblePrimitive.Content
      data-slot='collapsible-content' forceMount={keepMounted || forceMount} class={styles} {...rest}
    >
      {children}
    </CollapsiblePrimitive.Content>
  )
}
`,
      },
    ],
  },
  componentSource('navigation-menu', 'Navigation links with an optional shared content viewport', navigationMenuSource, {
    registryDependencies: ['component-icons', 'direction'],
    dependencies: ['@fictjs/radix-ui', '@fictjs/floating-ui-dom'],
  }),
]
