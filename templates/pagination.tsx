import type { JSX } from 'fict'
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from '@/lib/component-icons'
import { cn } from '@/lib/cn'
import { buttonVariants, type ButtonProps } from '@/components/ui/button'

type NavProps = JSX.IntrinsicElements['nav']
type UlProps = JSX.IntrinsicElements['ul']
type LiProps = JSX.IntrinsicElements['li']
type AnchorProps = JSX.IntrinsicElements['a']
type SpanProps = JSX.IntrinsicElements['span']

export function Pagination(props: NavProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <nav data-slot='pagination' role='navigation' aria-label='pagination' class={cn('mx-auto flex w-full justify-center', className)} {...rest} />
}

export function PaginationContent(props: UlProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <ul data-slot='pagination-content' class={cn('flex flex-row items-center', 'cn-pagination-content gap-1', className)} {...rest} />
}

export function PaginationItem(props: LiProps) {
  return <li data-slot='pagination-item' {...props} />
}

type LinkProps = Omit<AnchorProps, 'size'> & Pick<ButtonProps, 'size'> & { isActive?: boolean }
type DirectionProps = LinkProps & { text?: string }

export function PaginationLink(props: LinkProps) {
  const { class: classProp, className = classProp, size = 'icon', isActive, ...rest } = props
  const variant = isActive ? 'outline' : 'ghost'
  return (
    <a
      data-slot="pagination-link"
      data-active={isActive}
      data-size={size}
      data-variant={variant}
      aria-current={isActive ? 'page' : undefined}
      class={cn(buttonVariants({ variant, size }), 'cn-pagination-link', className)}
      {...rest}
    />
  )
}

function Arrow(props: { previous?: boolean }) {
  return props.previous
    ? <ChevronLeftIcon data-icon="inline-start" class="cn-rtl-flip size-4 rtl:rotate-180" />
    : <ChevronRightIcon data-icon="inline-end" class="cn-rtl-flip size-4 rtl:rotate-180" />
}

export function PaginationPrevious(props: DirectionProps) {
  const { class: classProp, className = classProp, text, children, ...rest } = props
  return (
    <PaginationLink aria-label={text || 'Go to previous page'} size="default" class={cn('cn-pagination-previous gap-1 ps-2.5', className)} {...rest}>
      <Arrow previous />
      <span class="cn-pagination-previous-text hidden sm:block">{children ?? text ?? 'Previous'}</span>
    </PaginationLink>
  )
}

export function PaginationNext(props: DirectionProps) {
  const { class: classProp, className = classProp, text, children, ...rest } = props
  return (
    <PaginationLink aria-label={text || 'Go to next page'} size="default" class={cn('cn-pagination-next gap-1 pe-2.5', className)} {...rest}>
      <span class="cn-pagination-next-text hidden sm:block">{children ?? text ?? 'Next'}</span>
      <Arrow />
    </PaginationLink>
  )
}

export function PaginationEllipsis(props: SpanProps) {
  const { class: classProp, className = classProp, children, ...rest } = props
  return (
    <span aria-hidden="true" data-slot="pagination-ellipsis" class={cn('flex items-center justify-center', 'cn-pagination-ellipsis size-9 text-muted-foreground', className)} {...rest}>
      {children ?? <><MoreHorizontalIcon class="size-4" /><span class="sr-only">More pages</span></>}
    </span>
  )
}
