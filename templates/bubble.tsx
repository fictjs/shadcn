import type { JSX } from 'fict'
import { Slot } from '@fictjs/radix-ui'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/cn'

type Box = JSX.IntrinsicElements['div']
type Align = 'start' | 'end'

const bubbleVariants = cva('group/bubble relative flex w-fit min-w-0 max-w-full flex-col text-sm data-[align=end]:self-end', {
  variants: {
    variant: {
      default: 'bg-primary text-primary-foreground',
      secondary: 'bg-secondary text-secondary-foreground',
      muted: 'bg-muted text-foreground',
      tinted: 'bg-primary/10 text-foreground',
      outline: 'border bg-background text-foreground',
      ghost: 'text-foreground',
      destructive: 'bg-destructive text-destructive-foreground',
    },
  },
})

export function BubbleGroup(props: Box) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='bubble-group' class={cn('flex min-w-0 flex-col gap-1.5', className)} {...rest} />
}

export function Bubble(props: Box & VariantProps<typeof bubbleVariants> & { align?: Align }) {
  const { class: classProp, className = classProp, variant = 'default', align = 'start', ...rest } = props
  return (
    <div
      data-slot='bubble'
      data-align={align}
      data-variant={variant}
      class={cn(bubbleVariants({ variant }), 'rounded-2xl data-[align=end]:rounded-ee-sm data-[align=start]:rounded-es-sm', className)}
      {...rest}
    />
  )
}

export function BubbleContent(props: Box & { asChild?: boolean }) {
  const { class: classProp, className = classProp, asChild, ...rest } = props
  const styles = cn('w-fit max-w-full min-w-0 overflow-hidden px-3.5 py-2 text-start wrap-break-word', className)
  if (asChild) return <Slot.Root data-slot='bubble-content' class={styles} {...rest} />
  return <div data-slot='bubble-content' class={styles} {...rest} />
}

export function BubbleReactions(props: Box & { side?: 'top' | 'bottom'; align?: Align }) {
  const { side = 'bottom', align = 'end', class: classProp, className = classProp, ...rest } = props
  return (
    <div
      data-slot='bubble-reactions'
      data-align={align}
      data-side={side}
      class={cn(
        'absolute z-10 flex w-fit items-center gap-1 rounded-full border bg-popover px-1.5 py-0.5 text-xs text-popover-foreground shadow-xs',
        side === 'bottom' ? 'top-full -translate-y-1/3' : 'bottom-full translate-y-1/3',
        align === 'end' ? 'end-1' : 'start-1',
        className,
      )}
      {...rest}
    />
  )
}
