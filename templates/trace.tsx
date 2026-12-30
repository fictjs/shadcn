import type { JSX } from 'fict'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { ChevronRightIcon } from '@/lib/component-icons'
import { cn } from '@/lib/cn'

export function Trace(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='trace' class={cn('flex w-full min-w-0 flex-col gap-2 text-sm', 'cn-trace', className)} {...rest} />
}

type LineProps = JSX.IntrinsicElements['span'] & { status?: 'running' | 'pending' | 'error' }

export function TraceLine(props: LineProps) {
  const { status, class: classProp, className = classProp, ...rest } = props
  return (
    <span
      data-slot='trace-line'
      data-status={status}
      aria-busy={status === 'running'}
      class={cn(
        'group/trace-line inline-flex w-fit max-w-full min-w-0 items-center gap-2 text-muted-foreground',
        'data-[status=error]:text-destructive data-[status=pending]:opacity-60',
        'cn-trace-line',
        className,
      )}
      {...rest}
    />
  )
}

export function TraceIcon(props: JSX.IntrinsicElements['span']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span data-slot='trace-icon' aria-hidden='true' class={cn('inline-flex shrink-0 items-center justify-center [&_svg]:size-4', 'cn-trace-icon', className)} {...rest} />
}

export function TraceTitle(props: JSX.IntrinsicElements['span']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span data-slot='trace-title' class={cn('min-w-0 truncate font-medium motion-safe:group-data-[status=running]/trace-line:shimmer', className)} {...rest} />
}

export function TraceDescription(props: JSX.IntrinsicElements['span']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span data-slot='trace-description' class={cn('shrink-0 text-xs tabular-nums opacity-80', className)} {...rest} />
}

type DisclosureProps = Parameters<typeof Collapsible>[0]
type TraceCollapsibleProps = Omit<DisclosureProps, 'asChild' | 'open' | 'isExpanded'> & (
  | { open?: undefined; isExpanded?: undefined }
  | { open: DisclosureProps['open']; isExpanded?: never; onOpenChange: NonNullable<DisclosureProps['onOpenChange']> }
  | { isExpanded: DisclosureProps['isExpanded']; open?: never; onExpandedChange: NonNullable<DisclosureProps['onExpandedChange']> }
)

export function TraceCollapsible(props: TraceCollapsibleProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <Collapsible data-slot='trace-collapsible' class={cn('min-w-0', className)} {...rest} />
}

export function TraceCollapsibleTrigger(props: Omit<Parameters<typeof CollapsibleTrigger>[0], 'asChild'>) {
  const { class: classProp, className = classProp, children, ...rest } = props
  return (
    <CollapsibleTrigger
      data-slot='trace-collapsible-trigger'
      class={cn('group/trace-trigger max-w-full gap-1 rounded-sm text-start focus-visible:ring-2 focus-visible:ring-ring', 'cn-trace-collapsible-trigger', className)}
      {...rest}
    >
      {children}
      <TraceIcon class='transition-transform group-aria-expanded/trace-trigger:rotate-90'>
        <ChevronRightIcon class="size-full rtl:rotate-180" />
      </TraceIcon>
    </CollapsibleTrigger>
  )
}

export function TraceCollapsibleContent(props: Omit<Parameters<typeof CollapsibleContent>[0], 'asChild'>) {
  const { class: classProp, className = classProp, children, ...rest } = props
  return (
    <CollapsibleContent data-slot='trace-collapsible-content' class={cn('min-w-0 overflow-hidden', 'cn-trace-collapsible-content')} {...rest}>
      <div data-slot='trace-collapsible-content-inner' class={cn('ms-2 border-s py-1 ps-4 text-muted-foreground wrap-break-word', 'cn-trace-collapsible-content-inner', className)}>
        {children}
      </div>
    </CollapsibleContent>
  )
}
