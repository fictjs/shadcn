import type { JSX } from 'fict'
import { Slot } from '@fictjs/radix-ui'
import { ChevronRightIcon, MoreHorizontalIcon } from '@/lib/component-icons'
import { cn } from '@/lib/cn'
import { renderChild, type RenderTarget } from '@fictjs/shadcn-primitives/render-element'

type NavProps = JSX.IntrinsicElements['nav']
type OlProps = JSX.IntrinsicElements['ol']
type LiProps = JSX.IntrinsicElements['li']
type AnchorProps = JSX.IntrinsicElements['a']
type SpanProps = JSX.IntrinsicElements['span']

export function Breadcrumb(props: NavProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <nav data-slot='breadcrumb' aria-label='breadcrumb' class={cn(className)} {...rest} />
}

export function BreadcrumbList(props: OlProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <ol data-slot='breadcrumb-list' class={cn('flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground sm:gap-2.5', 'cn-breadcrumb-list', className)} {...rest} />
}

export function BreadcrumbItem(props: LiProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <li data-slot='breadcrumb-item' class={cn('inline-flex items-center gap-1.5', 'cn-breadcrumb-item', className)} {...rest} />
}

export function BreadcrumbLink(props: AnchorProps & RenderTarget & { asChild?: boolean }) {
  const { asChild, render, class: classProp, className = classProp, ...rest } = props
  const styles = cn('transition-colors hover:text-foreground', 'cn-breadcrumb-link', className)
  if (asChild || render != null) {
    const slotted = rest as Parameters<typeof Slot.Root>[0]
    return <Slot.Root data-slot="breadcrumb-link" class={styles} {...slotted}>{renderChild(render, () => props.children)}</Slot.Root>
  }
  return <a data-slot="breadcrumb-link" class={styles} {...rest} />
}

export function BreadcrumbPage(props: SpanProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span data-slot='breadcrumb-page' role='link' aria-disabled='true' aria-current='page' class={cn('font-normal text-foreground', 'cn-breadcrumb-page', className)} {...rest} />
}

export function BreadcrumbSeparator(props: LiProps) {
  const { class: classProp, className = classProp, children, ...rest } = props
  return (
    <li data-slot='breadcrumb-separator' role='presentation' aria-hidden='true' class={cn('text-muted-foreground', 'cn-breadcrumb-separator', className)} {...rest}>
      {children ?? (
        <ChevronRightIcon class="size-3.5 rtl:rotate-180" />
      )}
    </li>
  )
}

export function BreadcrumbEllipsis(props: SpanProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <span data-slot='breadcrumb-ellipsis' role='presentation' aria-hidden='true' class={cn('flex h-9 w-9 items-center justify-center', 'cn-breadcrumb-ellipsis', className)} {...rest}>
      <MoreHorizontalIcon class="size-4" />
      <span class="sr-only">More</span>
    </span>
  )
}
