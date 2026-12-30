import { MessageScroller as Primitive } from '@fictjs/shadcn-primitives/message-scroller'
import { buttonVariants } from '@/components/ui/button'
import { ArrowDownIcon } from '@/lib/component-icons'
import { cn } from '@/lib/cn'

export { animateMessage, MESSAGE_ANIMATIONS } from '@fictjs/shadcn-primitives/message-animations'
export type { MessageAnimationId, MessageAnimationPreset } from '@fictjs/shadcn-primitives/message-animations'

export {
  useMessageScroller,
  useMessageScrollerScrollable,
  useMessageScrollerVisibility,
} from '@fictjs/shadcn-primitives/message-scroller'
export type {
  MessageScrollerDefaultScrollPosition,
  MessageScrollerScrollAlign,
  MessageScrollerScrollable,
  MessageScrollerScrollOptions,
  MessageScrollerVisibilityState,
} from '@fictjs/shadcn-primitives/message-scroller'

export const MessageScrollerProvider = Primitive.Provider

export function MessageScroller(props: Parameters<typeof Primitive.Root>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <Primitive.Root data-slot='message-scroller' class={cn('relative flex size-full min-h-0 flex-col overflow-hidden', className)} {...rest} />
}

export function MessageScrollerViewport(props: Parameters<typeof Primitive.Viewport>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <Primitive.Viewport
      data-slot='message-scroller-viewport'
      class={cn('size-full min-h-0 min-w-0 overflow-y-auto overscroll-contain [scrollbar-gutter:stable] data-[pending-scroll]:invisible', className)}
      {...rest}
    />
  )
}

export function MessageScrollerContent(props: Parameters<typeof Primitive.Content>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <Primitive.Content data-slot='message-scroller-content' class={cn('flex h-max min-h-full flex-col', 'cn-message-scroller-content', className)} {...rest} />
}

export function MessageScrollerItem(props: Parameters<typeof Primitive.Item>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return <Primitive.Item data-slot='message-scroller-item' class={cn('min-w-0 shrink-0', className)} {...rest} />
}

type JumpProps = Parameters<typeof Primitive.Button>[0] & Pick<NonNullable<Parameters<typeof buttonVariants>[0]>, 'variant' | 'size'>

export function MessageScrollerButton(props: JumpProps) {
  const { direction = 'end', variant = 'secondary', size = 'icon-sm', class: classProp, className = classProp, children, ...rest } = props
  return (
    <Primitive.Button
      direction={direction}
      data-slot='message-scroller-button'
      data-variant={variant}
      data-size={size}
      class={cn(
        buttonVariants({ variant, size }),
        'absolute start-1/2 -translate-x-1/2 rounded-full border bg-background text-foreground shadow-sm transition-opacity data-[active=false]:pointer-events-none data-[active=false]:opacity-0 rtl:translate-x-1/2',
        direction === 'end' ? 'bottom-4' : 'top-4',
        className,
      )}
      {...rest}
    >
      {children ?? (
        <>
          <ArrowDownIcon class={cn('size-4', direction === 'start' && 'rotate-180')} />
          <span class='sr-only'>Scroll to {direction}</span>
        </>
      )}
    </Primitive.Button>
  )
}
