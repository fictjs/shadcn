import { Tooltip as TooltipPrimitive } from '@fictjs/radix-ui'
import { cn } from '@/lib/cn'

export const TooltipPortal = TooltipPrimitive.Portal
export const Tooltip = TooltipPrimitive.Root
export const TooltipTriggerEl = TooltipPrimitive.Trigger

export function TooltipProvider(props: Parameters<typeof TooltipPrimitive.Provider>[0]) {
  const { delayDuration = 0, ...rest } = props
  return <TooltipPrimitive.Provider delayDuration={delayDuration} {...rest} />
}

export function TooltipTrigger(props: Parameters<typeof TooltipPrimitive.Trigger>[0]) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

type ContentProps = Parameters<typeof TooltipPrimitive.Content>[0] & {
  container?: Parameters<typeof TooltipPrimitive.Portal>[0]['container']
  portalled?: boolean
}

function Content(props: Parameters<typeof TooltipPrimitive.Content>[0]) {
  const { class: classProp, className = classProp, sideOffset = 0, asChild, children, ...rest } = props
  const classes = cn(
    'cn-tooltip-content z-50 w-fit max-w-xs origin-(--radix-tooltip-content-transform-origin)',
    'rounded-md bg-foreground px-3 py-1.5 text-xs text-background',
    className,
  )
  if (asChild) {
    return <TooltipPrimitive.Content asChild data-slot="tooltip-content" sideOffset={sideOffset} class={classes} {...rest}>{children}</TooltipPrimitive.Content>
  }
  return (
    <TooltipPrimitive.Content data-slot="tooltip-content" sideOffset={sideOffset} class={classes} {...rest}>
      {children}
      <TooltipPrimitive.Arrow data-slot="tooltip-arrow" class="cn-tooltip-arrow z-50 fill-foreground" />
    </TooltipPrimitive.Content>
  )
}

export function TooltipContent(props: ContentProps) {
  const { portalled = true, container, ...rest } = props
  return portalled
    ? <TooltipPortal container={container}><Content {...rest} /></TooltipPortal>
    : <Content {...rest} />
}
