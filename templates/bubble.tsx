import type { JSX } from 'fict'
import { Slot } from '@fictjs/radix-ui'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/cn'
import { renderChild, type RenderTarget } from '@fictjs/shadcn-primitives/render-element'

type Box = JSX.IntrinsicElements['div']
type Align = 'start' | 'end'

const bubbleVariants = cva('group/bubble relative flex w-fit min-w-0 max-w-full flex-col text-sm data-[align=end]:self-end', {
  variants: {
    variant: {
      default: 'cn-bubble-variant-default bg-primary text-primary-foreground',
      secondary: 'cn-bubble-variant-secondary bg-secondary text-secondary-foreground',
      muted: 'cn-bubble-variant-muted bg-muted text-foreground',
      tinted: 'cn-bubble-variant-tinted bg-primary/10 text-foreground',
      outline: 'cn-bubble-variant-outline border bg-background text-foreground',
      ghost: 'cn-bubble-variant-ghost text-foreground',
      destructive: 'cn-bubble-variant-destructive bg-destructive text-destructive-foreground',
    },
  },
})

export function BubbleGroup(props: Box) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='bubble-group' class={cn('flex min-w-0 flex-col gap-1.5', 'cn-bubble-group', className)} {...rest} />
}

export function Bubble(props: Box & VariantProps<typeof bubbleVariants> & { align?: Align }) {
  const { class: classProp, className = classProp, variant = 'default', align = 'start', ...rest } = props
  return (
    <div
      data-slot='bubble'
      data-align={align}
      data-variant={variant}
      class={cn(bubbleVariants({ variant }), 'rounded-2xl data-[align=end]:rounded-ee-sm data-[align=start]:rounded-es-sm', 'cn-bubble', className)}
      {...rest}
    />
  )
}

export function BubbleContent(props: Box & RenderTarget & { asChild?: boolean }) {
  const { class: classProp, className = classProp, asChild, render, ...rest } = props
  const styles = cn('w-fit max-w-full min-w-0 overflow-hidden px-3.5 py-2 text-start wrap-break-word', 'cn-bubble-content', className)
  if (asChild || render != null) return <Slot.Root data-slot='bubble-content' class={styles} {...rest}>{renderChild(render, () => props.children)}</Slot.Root>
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
        side === 'bottom' ? 'cn-bubble-reactions-side-bottom top-full -translate-y-1/3' : 'cn-bubble-reactions-side-top bottom-full translate-y-1/3',
        align === 'end' ? 'cn-bubble-reactions-align-end end-1' : 'cn-bubble-reactions-align-start start-1',
        'cn-bubble-reactions',
        className,
      )}
      {...rest}
    />
  )
}
