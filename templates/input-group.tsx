import type { JSX } from 'fict'
import { Button, type ButtonProps } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/cn'

type DivProps = JSX.IntrinsicElements['div']
type AddonProps = DivProps & { align?: 'inline-start' | 'inline-end' | 'block-start' | 'block-end' }

export function InputGroup(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <div data-slot="input-group" role="group"
      class={cn(
        'group/input-group relative flex w-full min-w-0 items-center outline-none has-[>textarea]:h-auto has-[[data-align^=block]]:h-auto transition-[color,box-shadow]',
        'has-[[data-align^=block]]:flex-col has-[:disabled]:bg-input/50 has-[[aria-invalid=true]]:border-destructive',
        'has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-2 has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50',
        'cn-input-group min-h-9 rounded-md border border-input bg-background shadow-sm',
        className,
      )} {...rest} />
  )
}

export function InputGroupAddon(props: AddonProps) {
  const { class: classProp, className = classProp, align = 'inline-start', onClick, ...rest } = props
  return (
    <div role="group" data-slot="input-group-addon" data-align={align}
      class={cn(
        'flex cursor-text items-center gap-2 px-2 text-sm text-muted-foreground select-none',
        align === 'inline-start' && ['order-first', 'cn-input-group-addon-align-inline-start pe-0'],
        align === 'inline-end' && ['order-last', 'cn-input-group-addon-align-inline-end ps-0'],
        align === 'block-start' && ['order-first w-full justify-start', 'cn-input-group-addon-align-block-start px-3 pt-2'],
        align === 'block-end' && ['order-last w-full justify-start', 'cn-input-group-addon-align-block-end px-3 pb-2'],
        'cn-input-group-addon',
        className,
      )}
      onClick={event => {
        onClick?.(event)
        if (event.defaultPrevented || (event.target as Element).closest('button, a, input, label, select, textarea, [role=button], [contenteditable]')) return
        const group = event.currentTarget.closest('[data-slot=input-group]')
        const control = group?.querySelector<HTMLElement>('[data-slot=input-group-control]')
          ?? group?.querySelector<HTMLElement>('input:not([type=hidden]), textarea')
        control?.focus()
      }} {...rest} />
  )
}

export function InputGroupInput(props: JSX.IntrinsicElements['input']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <Input data-slot="input-group-control" class={cn('min-w-0 flex-1 rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0', 'cn-input-group-input', className)} {...rest} />
}

// Use the same overloads as Button so TypeScript infers the event target
// for native, slotted and render-host controls separately.
export const InputGroupButton: typeof Button = (props: ButtonProps) => {
  const { size = 'xs', variant = 'ghost' } = props
  const classes = cn(
    'shadow-none',
    'cn-input-group-button',
    size === 'xs' && 'cn-input-group-button-size-xs',
    size === 'sm' && 'cn-input-group-button-size-sm',
    size === 'icon-xs' && 'cn-input-group-button-size-icon-xs',
    size === 'icon-sm' && 'cn-input-group-button-size-icon-sm',
    props.className ?? props.class,
  )
  // Keep forwarded attributes lazy. Destructuring a rest object here would
  // make Button's choice of host depend on changes to aria-describedby.
  const defaults = props.asChild ? {} : { type: 'button' as const }
  return <Button {...defaults} {...props} variant={variant} size={size} className={classes} />
}

export function InputGroupText(props: JSX.IntrinsicElements['span']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span class={cn('flex items-center gap-2 text-sm text-muted-foreground [&_svg]:pointer-events-none', 'cn-input-group-text', className)} {...rest} />
}

export function InputGroupTextarea(props: JSX.IntrinsicElements['textarea']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <Textarea data-slot="input-group-control" class={cn('min-w-0 flex-1 resize-none rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0', 'cn-input-group-textarea', className)} {...rest} />
}
