import type { JSX } from 'fict'
import { cn } from '@/lib/cn'

export function MessageGroup(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='message-group' class={cn('flex min-w-0 flex-col gap-4', 'cn-message-group', className)} {...rest} />
}

export function Message(props: JSX.IntrinsicElements['div'] & { align?: 'start' | 'end' }) {
  const { class: classProp, className = classProp, align = 'start', ...rest } = props
  return (
    <div data-slot='message' data-align={align} class={cn('group/message relative flex w-full min-w-0 gap-3 data-[align=end]:flex-row-reverse', 'cn-message', className)} {...rest} />
  )
}

export function MessageAvatar(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='message-avatar' class={cn('flex size-8 shrink-0 items-center justify-center self-end overflow-hidden rounded-full bg-muted text-xs font-medium', 'cn-message-avatar', className)} {...rest} />
}

export function MessageContent(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='message-content' class={cn('flex min-w-0 flex-1 flex-col gap-1.5 wrap-break-word group-data-[align=end]/message:items-end', 'cn-message-content', className)} {...rest} />
}

export function MessageHeader(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='message-header' class={cn('flex max-w-full min-w-0 items-center gap-2 text-sm font-medium', 'cn-message-header', className)} {...rest} />
}

export function MessageFooter(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='message-footer' class={cn('flex max-w-full min-w-0 items-center gap-2 text-xs text-muted-foreground group-data-[align=end]/message:justify-end', 'cn-message-footer', className)} {...rest} />
}
