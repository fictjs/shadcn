import { contentRef, portalComponents } from './portal'
import { componentSource, renderTarget, slottedControl } from './source-template'
import type { RegistryEntry } from '../types'

const triggerControls = `type TriggerControls = {
  isOpen?: PortalRootProps['open']
  defaultOpen?: PortalRootProps['defaultOpen']
  onOpenChange?: PortalRootProps['onOpenChange']
}`

function floatingTrigger(name: 'Popover' | 'Tooltip' | 'HoverCard') {
  const tooltip = name === 'Tooltip'
  const defaults = name === 'HoverCard' ? ' openDelay={props.delay} closeDelay={props.closeDelay}' : ''
  const placement = tooltip ? 'top' : 'bottom'
  const body = `<${name} open={isOpen} defaultOpen={defaultOpen} onOpenChange={onOpenChange}${defaults} placement="${placement}" {...pair.options}>
        <TriggerHost {...host} asChild>{pair.host}</TriggerHost>
        <${name}Content>{pair.content}</${name}Content>
      </${name}>`
  return `${triggerControls}

export function ${name}Trigger(props: TriggerProps & TriggerControls${tooltip ? " & { delay?: PortalRootProps['delayDuration'] }" : ''}) {
  const { isOpen, defaultOpen, onOpenChange, ${tooltip ? 'delay, ' : ''}...host } = props
  const pair = untrack(() => props.asChild || props.render != null ? undefined : splitOverlayTrigger(props.children, ${name}))
  if (!pair) return <TriggerHost {...host} />
  return (
    ${tooltip ? '<TooltipProvider delayDuration={delay}>\n      ' + body + '\n    </TooltipProvider>' : body.replaceAll('\n  ', '\n')}
  )
}`
}

const tooltipSource = `import { createContext, onMount, untrack, useContext, type FictNode } from 'fict'
import { createSignal } from 'fict/advanced'
import { Direction, Tooltip as TooltipPrimitive } from '@fictjs/radix-ui'
import { overlayPosition, type PlacementProps, type SideProp } from '@/components/ui/direction'
import { splitOverlayTrigger } from '@/lib/primitives/overlay-branches'
import { cn } from '@/lib/cn'

${renderTarget}

export const TooltipTriggerEl = TooltipPrimitive.Trigger

export function TooltipProvider(props: Parameters<typeof TooltipPrimitive.Provider>[0]) {
  const { delayDuration = 0, ...rest } = props
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delayDuration={delayDuration} {...rest} />
}

type TriggerProps = Parameters<typeof TooltipPrimitive.Trigger>[0] & RenderTarget
${floatingTrigger('Tooltip')}

${slottedControl('TriggerHost', 'TooltipPrimitive.Trigger', 'tooltip-trigger')}

type TooltipContentProps = Omit<Parameters<typeof TooltipPrimitive.Content>[0], 'side'> & { side?: SideProp }
function TooltipSurface(props: TooltipContentProps) {
  const inherited = useContext(Direction.DirectionContext)
  const direction = () => props.dir === 'ltr' || props.dir === 'rtl' ? props.dir : inherited ?? 'ltr'
  const { side, class: classProp, className = classProp, asChild, children, ...rest } = props
  const options = useContext(PortalScope).root
  const position = overlayPosition(options, side, direction(), options?.placement ? 4 : 0, props)
  const classes = cn(
    'z-50 w-fit max-w-xs origin-(--radix-tooltip-content-transform-origin) bg-foreground text-background',
    'cn-tooltip-content rounded-md px-3 py-1.5 text-xs',
    position.centered !== 0 && 'data-[side=top]:[--arrow-sign:-1] data-[side=left]:[--arrow-sign:-1]',
    options?.className ?? options?.class, className,
  )
  if (asChild) {
    return <TooltipPrimitive.Content asChild data-slot="tooltip-content" side={position.side} align={position.align} dir={inherited ?? position.dir}
      sideOffset={position.sideOffset} alignOffset={position.alignOffset} class={classes} {...rest} {...position.adjustment}>{children}</TooltipPrimitive.Content>
  }
  return (
    <TooltipPrimitive.Content data-slot="tooltip-content" side={position.side} align={position.align} dir={inherited ?? position.dir}
      sideOffset={position.sideOffset} alignOffset={position.alignOffset} class={classes} {...rest} {...position.adjustment}>
      {children}
      <TooltipPrimitive.Arrow data-slot="tooltip-arrow"
        class={cn('z-50 fill-foreground', 'cn-tooltip-arrow')}
        style={position.centered ? { translate: 'calc(' + position.centered + 'px * var(--arrow-sign, 1))' } : undefined}
      />
    </TooltipPrimitive.Content>
  )
}

${portalComponents('Tooltip', 'tooltip')}
`

// The two supported shapes are a normal trigger inside a root or a trigger
// around one host and one matching panel. Never wrap a Button in a button.
function compoundTrigger(name: 'Dialog' | 'Sheet' | 'AlertDialog', slot: string) {
  return `${triggerControls}

export function ${name}Trigger(props: Parameters<typeof DialogPrimitive.Trigger>[0] & RenderTarget & TriggerControls) {
  const { render, asChild, children, isOpen, defaultOpen, onOpenChange, ...rest } = props
  const pair = untrack(() => asChild || render != null ? undefined : splitOverlayTrigger(children, ${name}))
  if (pair) {
    return (
      <${name} open={isOpen} defaultOpen={defaultOpen} onOpenChange={onOpenChange} {...pair.options}>
        <DialogPrimitive.Trigger data-slot='${slot}-trigger' asChild {...rest}>{pair.host}</DialogPrimitive.Trigger>
        <${name}Content>{pair.content}</${name}Content>
      </${name}>
    )
  }
  return (
    <DialogPrimitive.Trigger data-slot='${slot}-trigger' asChild={asChild || render != null} {...rest}>
      {renderChild(render, () => children)}
    </DialogPrimitive.Trigger>
  )
}`
}

// Radix leaves the close control unstyled for custom hosts. Opt into the
// same variants as Button when a caller supplies a size or variant.
function closeControl(name: 'Dialog' | 'Sheet', slot: string) {
  return `type CloseProps = Parameters<typeof DialogPrimitive.Close>[0] & RenderTarget &
  Pick<NonNullable<Parameters<typeof buttonVariants>[0]>, 'variant' | 'size'>

export function ${name}Close(props: CloseProps) {
  const { render, asChild, children, variant, size, class: classProp, className = classProp, ...rest } = props
  const styled = variant != null || size != null
  return (
    <DialogPrimitive.Close
      data-slot='${slot}-close'
      asChild={asChild || render != null}
      data-variant={styled ? variant ?? 'outline' : undefined}
      data-size={styled ? size ?? 'default' : undefined}
      class={styled ? cn(buttonVariants({ variant: variant ?? 'outline', size: size ?? 'default' }), className) : className}
      {...rest}
    >
      {renderChild(render, () => children)}
    </DialogPrimitive.Close>
  )
}`
}

export const overlayComponentRegistry: RegistryEntry[] = [
  {
    name: 'dialog',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Dialog primitives with styled wrappers',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: ['component-icons', 'button', 'overlay-branches'],
    files: [
      {
        path: '{{componentsDir}}/dialog.tsx',
        content: context => `import { createContext, onMount, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { jsx } from 'fict/jsx-runtime'
import { Direction, Dialog as DialogPrimitive, Slot } from '@fictjs/radix-ui'
import { buttonVariants } from '${context.uiImport('button')}'
import { XIcon } from '${context.aliasFor(context.config.libDir + '/component-icons')}'

import { OverlayOwners, splitOverlayTrigger, useOverlayBranch, useOverlayOwners } from '${context.aliasFor(context.config.libDir + '/primitives/overlay-branches')}'
import { cn } from '${context.imports.cn}'

${renderTarget}

${portalComponents('Dialog', 'dialog')}
export type DialogPrimitiveProps = Parameters<typeof Dialog>[0]
export type DialogTriggerPrimitiveProps = Parameters<typeof DialogPrimitive.Trigger>[0]
${compoundTrigger('Dialog', 'dialog')}

export function DialogOverlay(props: Parameters<typeof DialogPrimitive.Overlay>[0]) {
  const owners = useOverlayOwners()
  const { class: classProp, className = classProp, ...rest } = props
  return <DialogPrimitive.Overlay data-slot='dialog-overlay' data-overlay-owners={owners} class={cn('fixed inset-0 z-50 bg-background/80 backdrop-blur-sm', 'cn-dialog-overlay', className)} {...rest} />
}

type DialogContentProps = Parameters<typeof DialogPrimitive.Content>[0] & { showCloseButton?: boolean; closeLabel?: string }

${contentRef}

function DialogSurface(props: DialogContentProps) {
  const options = useContext(PortalScope).root
  const direction = useContext(Direction.DirectionContext)
  const branch = useOverlayBranch()
  const {
    onFocusOutside, onInteractOutside, onPointerDownOutside,
    class: classProp, className = classProp, ref, asChild, children,
    showCloseButton = options?.showCloseButton ?? true, closeLabel = options?.closeLabel ?? 'Close', ...rest
  } = props
  return (
    <>
      <DialogOverlay />
      <OverlayOwners.Provider value={branch.descendants}>
        <DialogPrimitive.Content
          dir={direction}
          data-overlay-owners={branch.owners}
          onFocusOutside={branch.guard(onFocusOutside)}
          onInteractOutside={branch.guard(onInteractOutside)}
          onPointerDownOutside={branch.guard(onPointerDownOutside)}
          asChild={asChild}
          data-slot='dialog-content'
          class={cn(
            'fixed left-1/2 top-1/2 z-50 grid w-full max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 border bg-background p-6 shadow-lg duration-200 sm:rounded-lg',
            'cn-dialog-content', options?.className ?? options?.class,
            className,
          )}
          {...rest}
        >
          {ref && <ContentRef target={ref} />}
          {/* Slottable reads the child vnode before Fict evaluates lazy JSX props. */}
          {asChild ? jsx(Slot.Slottable, { children }) : children}
          {showCloseButton && <DialogPrimitive.Close aria-label={closeLabel} data-slot='dialog-close'
            data-variant='ghost' data-size='icon-sm'
            class={cn(buttonVariants({ variant: 'ghost', size: 'icon-sm' }), 'absolute end-4 top-4', 'cn-dialog-close')}>
            <XIcon class='size-4' />
          </DialogPrimitive.Close>}
        </DialogPrimitive.Content>
      </OverlayOwners.Provider>
    </>
  )
}

export function DialogHeader(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='dialog-header' class={cn('flex flex-col space-y-1.5 text-center sm:text-left', 'cn-dialog-header', className)} {...rest} />
}

export function DialogFooter(props: JSX.IntrinsicElements['div'] & { showCloseButton?: boolean; closeLabel?: string }) {
  const { class: classProp, className = classProp, children, showCloseButton = false, closeLabel = 'Close', ...rest } = props
  return (
    <div data-slot='dialog-footer' class={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', 'cn-dialog-footer', className)} {...rest}>
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close data-slot='dialog-close' data-variant='outline' data-size='default'
          class={buttonVariants({ variant: 'outline' })}>{closeLabel}</DialogPrimitive.Close>
      )}
    </div>
  )
}

export function DialogTitle(props: Parameters<typeof DialogPrimitive.Title>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <DialogPrimitive.Title data-slot='dialog-title' class={cn('text-lg font-semibold leading-none tracking-tight', 'cn-dialog-title', className)} {...rest} />
}

export function DialogDescription(props: Parameters<typeof DialogPrimitive.Description>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <DialogPrimitive.Description data-slot='dialog-description' class={cn('text-sm text-muted-foreground', 'cn-dialog-description', className)} {...rest} />
}

${closeControl('Dialog', 'dialog')}
`,
      },
    ],
  },
  {
    name: 'alert-dialog',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Alert dialog wrappers',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: ['button', 'overlay-branches'],
    files: [
      {
        path: '{{componentsDir}}/alert-dialog.tsx',
        content: context => `import { createContext, onMount, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { jsx } from 'fict/jsx-runtime'
import { Direction, Dialog as DialogPrimitive, Slot } from '@fictjs/radix-ui'

import { OverlayOwners, splitOverlayTrigger, useOverlayBranch, useOverlayOwners } from '${context.aliasFor(context.config.libDir + '/primitives/overlay-branches')}'
import { cn } from '${context.imports.cn}'
import { buttonVariants } from '${context.uiImport('button')}'

// Keep the slotted host directly under Dialog.Content so its role, focus
// scope and outside-interaction guards all reach the same element.
const AlertDialogPrimitive = {
  Root(props: Omit<Parameters<typeof DialogPrimitive.Root>[0], 'modal'>) {
    return <DialogPrimitive.Root {...props} modal />
  },
  Portal: DialogPrimitive.Portal,
}

${renderTarget}

${portalComponents('AlertDialog', 'alert-dialog')}
${compoundTrigger('AlertDialog', 'alert-dialog')}

type AlertDialogContentProps = Omit<Parameters<typeof DialogPrimitive.Content>[0],
  'onInteractOutside' | 'onPointerDownOutside'> & {
  size?: 'default' | 'sm'
}

type AlertDialogActionProps = Parameters<typeof DialogPrimitive.Close>[0] & Pick<NonNullable<Parameters<typeof buttonVariants>[0]>, 'variant' | 'size'>

export function AlertDialogOverlay(props: Parameters<typeof DialogPrimitive.Overlay>[0]) {
  const owners = useOverlayOwners()
  const { class: classProp, className = classProp, ...rest } = props
  return <DialogPrimitive.Overlay data-slot='alert-dialog-overlay' data-overlay-owners={owners} class={cn('fixed inset-0 z-50 bg-background/80 backdrop-blur-sm', 'cn-alert-dialog-overlay', className)} {...rest} />
}

${contentRef}

function AlertDialogSurface(props: AlertDialogContentProps) {
  const options = useContext(PortalScope).root
  const direction = useContext(Direction.DirectionContext)
  const branch = useOverlayBranch()
  const {
    onFocusOutside, class: classProp, className = classProp, ref, asChild, children,
    size = options?.size ?? 'default', onOpenAutoFocus, ...rest
  } = props
  function focusCancel(event: Event) {
    onOpenAutoFocus?.(event)
    if (event.defaultPrevented) return
    const host = event.currentTarget as HTMLElement
    const cancel = host.querySelector<HTMLElement>('[data-slot="alert-dialog-cancel"]:not(:disabled)')
    if (!cancel) return
    event.preventDefault()
    cancel.focus({ preventScroll: true })
  }
  return (
    <>
      {/* The layer registers its document listener after the opening press. */}
      <AlertDialogOverlay onPointerDown={event => event.preventDefault()} />
      <OverlayOwners.Provider value={branch.descendants}>
        <DialogPrimitive.Content
          dir={direction}
          data-overlay-owners={branch.owners}
          onFocusOutside={branch.guard(onFocusOutside)}
          data-slot='alert-dialog-content'
          data-size={size}
          class={cn(
            'group/alert-dialog-content fixed left-1/2 top-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 gap-4 border bg-background p-6 shadow-lg duration-200 sm:rounded-lg',
            size === 'sm' ? 'max-w-xs' : 'max-w-lg',
            'cn-alert-dialog-content', options?.className ?? options?.class,
            className,
          )}
          {...rest}
          role='alertdialog'
          asChild={asChild}
          onOpenAutoFocus={focusCancel}
          onPointerDownOutside={event => event.preventDefault()}
          onInteractOutside={event => event.preventDefault()}
        >
          {ref && <ContentRef target={ref} />}
          {asChild ? jsx(Slot.Slottable, { children }) : children}
        </DialogPrimitive.Content>
      </OverlayOwners.Provider>
    </>
  )
}

export function AlertDialogHeader(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='alert-dialog-header' class={cn('flex flex-col space-y-2 text-center sm:text-left', 'cn-alert-dialog-header', className)} {...rest} />
}

export function AlertDialogFooter(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='alert-dialog-footer' class={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2', 'cn-alert-dialog-footer', className)} {...rest} />
}

export function AlertDialogTitle(props: Parameters<typeof DialogPrimitive.Title>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <DialogPrimitive.Title data-slot='alert-dialog-title' class={cn('text-lg font-semibold', 'cn-alert-dialog-title', className)} {...rest} />
}

export function AlertDialogDescription(props: Parameters<typeof DialogPrimitive.Description>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <DialogPrimitive.Description data-slot='alert-dialog-description' class={cn('text-sm text-muted-foreground', 'cn-alert-dialog-description', className)} {...rest} />
}

export function AlertDialogMedia(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='alert-dialog-media' class={cn('mb-2 flex size-10 items-center justify-center rounded-full bg-muted [&_svg]:size-5', 'cn-alert-dialog-media', className)} {...rest} />
}

export function AlertDialogAction(props: AlertDialogActionProps) {
  const { class: classProp, className = classProp, variant = 'default', size = 'default', ...rest } = props
  return <DialogPrimitive.Close data-slot='alert-dialog-action' data-size={size} data-variant={variant} class={cn(buttonVariants({ variant, size }), className)} {...rest} />
}

export function AlertDialogCancel(props: AlertDialogActionProps) {
  const { class: classProp, className = classProp, variant = 'outline', size = 'default', ...rest } = props
  return <DialogPrimitive.Close data-slot='alert-dialog-cancel' data-size={size} data-variant={variant} class={cn(buttonVariants({ variant, size }), className)} {...rest} />
}
`,
      },
    ],
  },
  {
    name: 'popover',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Popover primitive wrappers',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: ['direction', 'overlay-branches'],
    files: [
      {
        path: '{{componentsDir}}/popover.tsx',
        content: context => `import { createContext, onMount, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { Direction, Popover as PopoverPrimitive } from '@fictjs/radix-ui'

import { OverlayOwners, splitOverlayTrigger, useOverlayBranch } from '${context.aliasFor(context.config.libDir + '/primitives/overlay-branches')}'
import { overlayPosition, type PlacementProps, type SideProp } from '${context.uiImport('direction')}'
import { cn } from '${context.imports.cn}'

${renderTarget}

${portalComponents('Popover', 'popover')}
export function PopoverAnchor(props: Parameters<typeof PopoverPrimitive.Anchor>[0]) {
  return <PopoverPrimitive.Anchor data-slot='popover-anchor' {...props} />
}
type TriggerProps = Parameters<typeof PopoverPrimitive.Trigger>[0] & RenderTarget & { nativeButton?: boolean }

${floatingTrigger('Popover')}

function TriggerHost(props: TriggerProps) {
  const { render, asChild, children, nativeButton, onKeyDown, onClickCapture, disabled, type, ...rest } = props
  return (
    <PopoverPrimitive.Trigger
      data-slot='popover-trigger'
      asChild={asChild || render != null}
      role={nativeButton === false ? 'button' : undefined}
      tabIndex={nativeButton === false ? (disabled ? -1 : 0) : undefined}
      type={nativeButton === false ? undefined : type ?? 'button'}
      disabled={nativeButton === false ? undefined : disabled}
      aria-disabled={nativeButton === false && disabled ? true : undefined}
      {...rest}
      onClickCapture={event => {
        if (nativeButton === false && disabled) {
          event.preventDefault()
          event.stopPropagation()
        } else onClickCapture?.(event)
      }}
      onKeyDown={event => {
        onKeyDown?.(event)
        if (nativeButton !== false || disabled || event.defaultPrevented || event.target !== event.currentTarget) return
        if (event.currentTarget.matches('a[href],button')) return
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          event.currentTarget.click()
        }
      }}
    >
      {renderChild(render, () => children)}
    </PopoverPrimitive.Trigger>
  )
}
${slottedControl('PopoverClose', 'PopoverPrimitive.Close', 'popover-close')}

type PopoverContentProps = Omit<Parameters<typeof PopoverPrimitive.Content>[0], 'side'> & { side?: SideProp }

function PopoverSurface(props: PopoverContentProps) {
  const inherited = useContext(Direction.DirectionContext)
  const direction = () => props.dir === 'ltr' || props.dir === 'rtl' ? props.dir : inherited ?? 'ltr'
  const branch = useOverlayBranch()
  const { side, onFocusOutside, onInteractOutside, onPointerDownOutside, class: classProp, className = classProp, ...rest } = props
  const options = useContext(PortalScope).root
  const position = overlayPosition(options, side, direction(), 4, props)
  return (
    <OverlayOwners.Provider value={branch.descendants}>
      <PopoverPrimitive.Content
        data-slot='popover-content'
        data-overlay-owners={branch.owners}
        onFocusOutside={branch.guard(onFocusOutside)}
        onInteractOutside={branch.guard(onInteractOutside)}
        onPointerDownOutside={branch.guard(onPointerDownOutside)}
        side={position.side} align={position.align} dir={inherited ?? position.dir}
        sideOffset={position.sideOffset} alignOffset={position.alignOffset}
        class={cn(
          'z-50 w-72 max-h-[var(--radix-popover-content-available-height)] max-w-[var(--radix-popover-content-available-width)] overflow-auto overscroll-contain',
          'rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none',
          'cn-popover-content', options?.className ?? options?.class, className,
        )}
        {...rest} {...position.adjustment}
      />
    </OverlayOwners.Provider>
  )
}

export function PopoverHeader(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='popover-header' class={cn('flex flex-col gap-1', 'cn-popover-header', className)} {...rest} />
}

export function PopoverTitle(props: JSX.IntrinsicElements['h4']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <h4 data-slot='popover-title' class={cn('font-medium leading-none', 'cn-popover-title', className)} {...rest} />
}

export function PopoverDescription(props: JSX.IntrinsicElements['p']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <p data-slot='popover-description' class={cn('text-sm text-muted-foreground', 'cn-popover-description', className)} {...rest} />
}
`,
      },
    ],
  },
  componentSource('tooltip', 'Tooltip primitive wrappers', tooltipSource, {
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: ['direction', 'overlay-branches'],
  }),
  {
    name: 'hover-card',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Hover card primitive wrappers',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: ['direction', 'overlay-branches'],
    files: [
      {
        path: '{{componentsDir}}/hover-card.tsx',
        content: context => `import { createContext, onDestroy, onMount, untrack, useContext, type FictNode } from 'fict'
import { createSignal } from 'fict/advanced'
import { Direction, HoverCard as HoverCardPrimitive } from '@fictjs/radix-ui'

import { overlayPosition, type PlacementProps, type SideProp } from '${context.uiImport('direction')}'
import { splitOverlayTrigger, useOverlayOwners } from '${context.aliasFor(context.config.libDir + '/primitives/overlay-branches')}'
import { cn } from '${context.imports.cn}'

${renderTarget}

${portalComponents('HoverCard', 'hover-card', 'HoverCard', 'HoverCardRoot')}

type RootProps = PortalRootProps
type TriggerProps = Parameters<typeof HoverCardPrimitive.Trigger>[0] & RenderTarget & {
  delay?: RootProps['openDelay']
  closeDelay?: RootProps['closeDelay']
}
type Delays = { active?: TriggerProps }
const TriggerDelays = createContext<Delays | null>(null)
function readDelay(delay: RootProps['openDelay']) {
  return typeof delay === 'function' ? delay() : delay
}

export function HoverCard(props: RootProps) {
  const delays: Delays = {}
  const open = () => readDelay(delays.active?.delay) ?? readDelay(props.openDelay)
  const close = () => readDelay(delays.active?.closeDelay) ?? readDelay(props.closeDelay)
  return (
    <TriggerDelays.Provider value={delays}>
      <HoverCardRoot {...props} openDelay={open} closeDelay={close} />
    </TriggerDelays.Provider>
  )
}

${floatingTrigger('HoverCard')}

function TriggerHost(props: TriggerProps) {
  const delays = useContext(TriggerDelays)
  const { render, asChild, children, delay, closeDelay, onPointerEnter, onFocus, ...rest } = props
  // Set the active trigger before the primitive schedules its own timer.
  onDestroy(() => { if (delays?.active === props) delays.active = undefined })
  return (
    <HoverCardPrimitive.Trigger
      data-slot='hover-card-trigger'
      asChild={asChild || render != null}
      {...rest}
      onPointerEnter={event => {
        onPointerEnter?.(event)
        if (delays && !event.defaultPrevented && event.pointerType !== 'touch') delays.active = props
      }}
      onFocus={event => {
        onFocus?.(event)
        if (delays && !event.defaultPrevented) delays.active = props
      }}
    >
      {renderChild(render, () => children)}
    </HoverCardPrimitive.Trigger>
  )
}
export const HoverCardTriggerEl = HoverCardTrigger

type HoverCardContentProps = Omit<Parameters<typeof HoverCardPrimitive.Content>[0], 'side'> & { side?: SideProp }

function HoverCardSurface(props: HoverCardContentProps) {
  const owners = useOverlayOwners()
  const inherited = useContext(Direction.DirectionContext)
  const direction = () => props.dir === 'ltr' || props.dir === 'rtl' ? props.dir : inherited ?? 'ltr'
  const { side, class: classProp, className = classProp, ...rest } = props
  const options = useContext(PortalScope).root
  const position = overlayPosition(options, side, direction(), 4, props)
  return (
    <HoverCardPrimitive.Content
      data-slot='hover-card-content' data-overlay-owners={owners}
      side={position.side} align={position.align ?? 'center'} dir={inherited ?? position.dir}
      sideOffset={position.sideOffset} alignOffset={position.alignOffset}
      class={cn('z-50 w-64 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none', 'cn-hover-card-content', options?.className ?? options?.class, className)}
      {...rest} {...position.adjustment}
    />
  )
}
`,
      },
    ],
  },
  {
    name: 'sheet',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Drawer-style sheet based on dialog primitives',
    dependencies: ['@fictjs/radix-ui', 'class-variance-authority'],
    registryDependencies: ['component-icons', 'button', 'overlay-branches'],
    files: [
      {
        path: '{{componentsDir}}/sheet.tsx',
        content: context => `import { createContext, onMount, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { jsx } from 'fict/jsx-runtime'
import { Direction, Dialog as DialogPrimitive, Slot } from '@fictjs/radix-ui'
import { buttonVariants } from '${context.uiImport('button')}'
import { XIcon } from '${context.aliasFor(context.config.libDir + '/component-icons')}'
import { cva, type VariantProps } from 'class-variance-authority'

import { OverlayOwners, splitOverlayTrigger, useOverlayBranch, useOverlayOwners } from '${context.aliasFor(context.config.libDir + '/primitives/overlay-branches')}'
import { cn } from '${context.imports.cn}'

const sheetVariants = cva(
  'fixed z-50 flex flex-col gap-4 bg-background p-6 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500',
  {
    variants: {
      side: {
        top: 'inset-x-0 top-0 border-b',
        bottom: 'inset-x-0 bottom-0 border-t',
        left: 'inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm',
        right: 'inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm',
      },
    },
    defaultVariants: {
      side: 'right',
    },
  },
)

${renderTarget}

${portalComponents('Sheet', 'sheet', 'Dialog')}
export type SheetPrimitiveProps = Parameters<typeof Sheet>[0]
export type SheetTriggerPrimitiveProps = Parameters<typeof DialogPrimitive.Trigger>[0]
${compoundTrigger('Sheet', 'sheet')}
${closeControl('Sheet', 'sheet')}

type SheetContentProps = Parameters<typeof DialogPrimitive.Content>[0] & VariantProps<typeof sheetVariants> & { overlay?: FictNode; showCloseButton?: boolean; closeLabel?: string }

export function SheetOverlay(props: Parameters<typeof DialogPrimitive.Overlay>[0]) {
  const owners = useOverlayOwners()
  const { class: classProp, className = classProp, ...rest } = props
  return <DialogPrimitive.Overlay data-slot='sheet-overlay' data-overlay-owners={owners} class={cn('fixed inset-0 z-50 bg-black/80', 'cn-sheet-overlay', className)} {...rest} />
}

${contentRef}

function SheetSurface(props: SheetContentProps) {
  const options = useContext(PortalScope).root
  const direction = useContext(Direction.DirectionContext)
  const branch = useOverlayBranch()
  const {
    onFocusOutside, onInteractOutside, onPointerDownOutside,
    class: classProp, className = classProp, ref, asChild, children,
    side = options?.side ?? 'right', overlay,
    showCloseButton = options?.showCloseButton ?? true, closeLabel = options?.closeLabel ?? 'Close', ...rest
  } = props
  return (
    <>
      {overlay === undefined ? <SheetOverlay /> : overlay}
      <OverlayOwners.Provider value={branch.descendants}>
        <DialogPrimitive.Content
          dir={direction}
          data-overlay-owners={branch.owners}
          onFocusOutside={branch.guard(onFocusOutside)}
          onInteractOutside={branch.guard(onInteractOutside)}
          onPointerDownOutside={branch.guard(onPointerDownOutside)}
          asChild={asChild} data-slot='sheet-content' data-side={side}
          class={cn(sheetVariants({ side }), 'cn-sheet-content', options?.className ?? options?.class, className)}
          {...rest}
        >
          {ref && <ContentRef target={ref} />}
          {/* Slottable reads the child vnode before Fict evaluates lazy JSX props. */}
          {asChild ? jsx(Slot.Slottable, { children }) : children}
          {showCloseButton && (
            <DialogPrimitive.Close aria-label={closeLabel} data-slot='sheet-close'
              data-variant='ghost' data-size='icon-sm'
              class={cn(buttonVariants({ variant: 'ghost', size: 'icon-sm' }), 'absolute end-4 top-4', 'cn-sheet-close')}>
              <XIcon class='size-4' />
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Content>
      </OverlayOwners.Provider>
    </>
  )
}

export function SheetHeader(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='sheet-header' class={cn('flex flex-col space-y-2 text-center sm:text-left', 'cn-sheet-header', className)} {...rest} />
}

export function SheetFooter(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='sheet-footer' class={cn('mt-auto flex flex-col gap-2 sm:flex-row sm:justify-end', 'cn-sheet-footer', className)} {...rest} />
}

export function SheetTitle(props: Parameters<typeof DialogPrimitive.Title>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <DialogPrimitive.Title data-slot='sheet-title' class={cn('text-lg font-semibold text-foreground', 'cn-sheet-title', className)} {...rest} />
}

export function SheetDescription(props: Parameters<typeof DialogPrimitive.Description>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <DialogPrimitive.Description data-slot='sheet-description' class={cn('text-sm text-muted-foreground', 'cn-sheet-description', className)} {...rest} />
}
`,
      },
    ],
  },
]
