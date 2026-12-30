import { createContext, onMount, untrack, useContext, type FictNode } from 'fict'
import { createSignal } from 'fict/advanced'
import { Tooltip as TooltipPrimitive } from '@fictjs/radix-ui'
import { resolveSide, useDirection, type SideProp } from '@/components/ui/direction'
import { cn } from '@/lib/cn'

export const TooltipTriggerEl = TooltipPrimitive.Trigger

export function TooltipProvider(props: Parameters<typeof TooltipPrimitive.Provider>[0]) {
  const { delayDuration = 0, ...rest } = props
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delayDuration={delayDuration} {...rest} />
}

export function TooltipTrigger(props: Parameters<typeof TooltipPrimitive.Trigger>[0]) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

type TooltipContentProps = Omit<Parameters<typeof TooltipPrimitive.Content>[0], 'side'> & { side?: SideProp }
function TooltipSurface(props: TooltipContentProps) {
  const direction = useDirection()
  const { side, class: classProp, className = classProp, sideOffset = 0, asChild, children, ...rest } = props
  const classes = cn(
    'z-50 w-fit max-w-xs origin-(--radix-tooltip-content-transform-origin) bg-foreground text-background',
    'cn-tooltip-content rounded-md px-3 py-1.5 text-xs',
    className,
  )
  if (asChild) {
    return <TooltipPrimitive.Content asChild data-slot="tooltip-content" side={resolveSide(side, direction())} sideOffset={sideOffset} class={classes} {...rest}>{children}</TooltipPrimitive.Content>
  }
  return (
    <TooltipPrimitive.Content data-slot="tooltip-content" side={resolveSide(side, direction())} sideOffset={sideOffset} class={classes} {...rest}>
      {children}
      <TooltipPrimitive.Arrow data-slot="tooltip-arrow" class={cn('z-50 fill-foreground', 'cn-tooltip-arrow')} />
    </TooltipPrimitive.Content>
  )
}
