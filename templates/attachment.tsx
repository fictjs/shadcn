import type { JSX } from 'fict'
import { Slot } from '@fictjs/radix-ui'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { renderChild, type RenderTarget } from '@fictjs/shadcn-primitives/render-element'

type AttachmentProps = JSX.IntrinsicElements['div'] & {
  state?: 'idle' | 'uploading' | 'processing' | 'error' | 'done'
  size?: 'default' | 'sm' | 'xs'
  orientation?: 'horizontal' | 'vertical'
}

export function Attachment(props: AttachmentProps) {
  const { state = 'done', size = 'default', orientation = 'horizontal', class: classProp, className = classProp, ...rest } = props
  return (
    <div
      data-slot='attachment'
      data-state={state}
      data-size={size}
      data-orientation={orientation}
      aria-busy={state === 'uploading' || state === 'processing'}
      class={cn(
        'group/attachment relative flex max-w-full min-w-0 shrink-0 rounded-lg border bg-card text-card-foreground transition-colors',
        'data-[state=idle]:border-dashed data-[state=error]:border-destructive/50 has-[[data-slot=attachment-trigger]]:hover:bg-muted/50',
        orientation === 'horizontal' ? ['items-center', 'cn-attachment-orientation-horizontal'] : ['flex-col', 'cn-attachment-orientation-vertical'],
        size === 'xs' ? 'cn-attachment-size-xs gap-1.5 p-1 text-xs' : size === 'sm' ? 'cn-attachment-size-sm gap-2 p-2 text-xs' : 'cn-attachment-size-default gap-3 p-3 text-sm',
        'cn-attachment',
        className,
      )}
      {...rest}
    />
  )
}

export function AttachmentGroup(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='attachment-group' class={cn('flex min-w-0 snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain py-1 *:snap-start', 'cn-attachment-group', className)} {...rest} />
}

export function AttachmentMedia(props: JSX.IntrinsicElements['div'] & { variant?: 'icon' | 'image' }) {
  const { variant = 'icon', class: classProp, className = classProp, ...rest } = props
  return (
    <div
      data-slot='attachment-media'
      data-variant={variant}
      class={cn(
        'grid size-10 shrink-0 place-items-center overflow-hidden rounded-md bg-muted group-data-[size=sm]/attachment:size-8 group-data-[size=xs]/attachment:size-6 group-data-[state=error]/attachment:text-destructive',
        variant === 'image' && ['[&_img]:size-full [&_img]:object-cover', 'cn-attachment-media-variant-image'],
        'cn-attachment-media',
        className,
      )}
      {...rest}
    />
  )
}

export function AttachmentContent(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='attachment-content' class={cn('max-w-full min-w-0 flex-1', 'cn-attachment-content', className)} {...rest} />
}

export function AttachmentTitle(props: JSX.IntrinsicElements['span']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span data-slot='attachment-title' class={cn('block truncate font-medium motion-safe:group-data-[state=uploading]/attachment:animate-pulse motion-safe:group-data-[state=processing]/attachment:animate-pulse', 'cn-attachment-title', className)} {...rest} />
}

export function AttachmentDescription(props: JSX.IntrinsicElements['span']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span data-slot='attachment-description' class={cn('block truncate text-xs text-muted-foreground group-data-[state=error]/attachment:text-destructive', 'cn-attachment-description', className)} {...rest} />
}

export function AttachmentActions(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='attachment-actions' class={cn('relative z-20 flex shrink-0 items-center gap-1', 'cn-attachment-actions', className)} {...rest} />
}

export function AttachmentAction(props: Parameters<typeof Button>[0]) {
  if (props.asChild) return <Button variant='ghost' size='icon-xs' data-slot='attachment-action' {...props} />
  return <Button variant='ghost' size='icon-xs' type='button' data-slot='attachment-action' {...props} />
}

type DefaultTriggerProps =
  | (JSX.IntrinsicElements['button'] & { asChild?: false })
  | (Parameters<typeof Slot.Root>[0] & { asChild: true; render?: never })
type RenderTriggerProps = JSX.IntrinsicElements['div'] & Required<RenderTarget> & { asChild?: false }
type TriggerProps = DefaultTriggerProps | RenderTriggerProps

export function AttachmentTrigger(props: RenderTriggerProps): JSX.Element
export function AttachmentTrigger(props: DefaultTriggerProps): JSX.Element
export function AttachmentTrigger(props: TriggerProps): JSX.Element
export function AttachmentTrigger(props: TriggerProps) {
  const styles = cn('absolute inset-0 z-10 rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-ring', 'cn-attachment-trigger', props.className ?? props.class)
  if (props.asChild || 'render' in props) {
    const { asChild, render, class: classProp, className, ...rest } = props
    return <Slot.Root {...rest} data-slot='attachment-trigger' class={styles}>{asChild ? props.children : renderChild(render ?? <button type="button" />, () => props.children)}</Slot.Root>
  }
  const { asChild, class: classProp, className, type = 'button', ...rest } = props
  return <button {...rest} type={type} data-slot='attachment-trigger' class={styles} />
}
