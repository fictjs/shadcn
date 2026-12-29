import type { JSX } from 'fict'
import { Slot } from '@fictjs/radix-ui'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/cn'

export const markerVariants = cva('group/marker relative flex w-full items-center gap-2 py-2 text-xs font-medium text-muted-foreground', {
  variants: {
    variant: {
      default: 'justify-center',
      separator: 'before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border',
      border: 'border-t',
    },
  },
  defaultVariants: { variant: 'default' },
})

type MarkerProps = JSX.IntrinsicElements['div'] & VariantProps<typeof markerVariants> & { asChild?: boolean }

export function Marker(props: MarkerProps) {
  const { class: classProp, className = classProp, variant = 'default', asChild, ...rest } = props
  const styles = cn(markerVariants({ variant }), className)
  if (asChild) return <Slot.Root data-slot='marker' data-variant={variant} class={styles} {...rest} />
  return <div data-slot='marker' data-variant={variant} class={styles} {...rest} />
}

export function MarkerIcon(props: JSX.IntrinsicElements['span']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span data-slot='marker-icon' aria-hidden='true' class={cn('shrink-0 [&_svg]:size-4', className)} {...rest} />
}

export function MarkerContent(props: JSX.IntrinsicElements['span']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span data-slot='marker-content' class={cn('min-w-0 wrap-break-word', className)} {...rest} />
}
