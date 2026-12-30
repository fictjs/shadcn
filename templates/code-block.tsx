import { onDestroy, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'

import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { useHighlightedCode } from '@/lib/hooks/use-highlighted-code'

type Source = string | (() => string)
type CodeBlockProps = JSX.IntrinsicElements['div'] & {
  variant?: 'default' | 'destructive'
  size?: 'default' | 'sm'
}

export function CodeBlock(props: CodeBlockProps) {
  const { class: classProp, className = classProp, size = 'default', variant = 'default', ...rest } = props
  return (
    <div
      data-slot='code-block'
      data-size={size}
      data-variant={variant}
      class={cn(
        'relative flex w-full min-w-0 flex-col overflow-hidden rounded-xl border bg-muted/40 text-sm',
        'data-[size=sm]:text-xs data-[variant=destructive]:border-destructive/40 data-[variant=destructive]:bg-destructive/5',
        'cn-code-block',
        variant === 'destructive' ? 'cn-code-block-variant-destructive' : 'cn-code-block-variant-default',
        className,
      )}
      {...rest}
    />
  )
}

export function CodeBlockHeader(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='code-block-header' class={cn('flex min-w-0 shrink-0 items-center gap-2 border-b px-4 py-2', 'cn-code-block-header', className)} {...rest} />
}

export function CodeBlockTitle(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='code-block-title' class={cn('min-w-0 truncate font-mono text-xs font-medium', 'cn-code-block-title', className)} {...rest} />
}

export function CodeBlockActions(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='code-block-actions' class={cn('ms-auto flex shrink-0 items-center gap-1', 'cn-code-block-actions', className)} {...rest} />
}

type CopyProps = Omit<JSX.IntrinsicElements['button'], 'value'> &
  Pick<NonNullable<Parameters<typeof buttonVariants>[0]>, 'size' | 'variant'> & { value: Source }

export function CodeBlockCopyButton(props: CopyProps) {
  const { value, class: classProp, className = classProp, variant = 'ghost', size = 'icon-xs', children, onClick, ...rest } = props
  const copied = createSignal(false)
  let attempt = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  const copy: NonNullable<CopyProps['onClick']> = async event => {
    onClick?.(event)
    if (event.defaultPrevented || !globalThis.navigator?.clipboard) return
    const current = ++attempt
    try {
      await navigator.clipboard.writeText(typeof value === 'function' ? value() : value)
      if (current !== attempt) return
      clearTimeout(timer)
      copied(true)
      timer = setTimeout(() => copied(false), 2000)
    } catch {
      if (current === attempt) copied(false)
    }
  }
  onDestroy(() => { ++attempt; clearTimeout(timer) })
  return (
    <>
      <Button
        type='button'
        data-slot='code-block-copy-button'
        variant={variant}
        size={size}
        class={cn('cn-code-block-copy-button', className)}
        aria-label={copied() ? 'Copied' : 'Copy'}
        data-copied={copied() || undefined}
        onClick={copy}
        {...rest}
      >
        {children ?? (
          <svg aria-hidden='true' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>
            {copied() ? <path d='m5 12 4 4L19 6' /> : <><rect x='8' y='8' width='13' height='13' rx='2' /><path d='M16 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h1' /></>}
          </svg>
        )}
      </Button>
      <span aria-live='polite' class='sr-only'>{copied() ? 'Copied' : ''}</span>
    </>
  )
}

type ContentProps = JSX.IntrinsicElements['pre'] & {
  wrap?: boolean
  lineNumbers?: boolean
  startLine?: number
  value?: Source
  language?: Source
}

function contentStyle(style: ContentProps['style'], start: number) {
  const reset = 'line ' + (start - 1)
  return typeof style === 'string' ? 'counter-reset:' + reset + ';' + style : { counterReset: reset, ...style }
}

export function CodeBlockContent(props: ContentProps) {
  const { children, class: classProp, className = classProp, style, wrap = false, lineNumbers = false, startLine = 1, value, language, ...rest } = props
  const text = () => typeof value === 'function' ? value() : value ?? (typeof children === 'string' ? children : '')
  const lines = useHighlightedCode(text, () => typeof language === 'function' ? language() : language ?? '')
  return (
    <pre
      data-slot='code-block-content'
      data-wrap={wrap || undefined}
      data-numbered={lineNumbers || undefined}
      dir='ltr'
      tabIndex={0}
      style={contentStyle(style, startLine)}
      class={cn(
        'min-h-0 min-w-0 overflow-auto py-3 text-start font-mono leading-6 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
        wrap ? 'whitespace-pre-wrap [overflow-wrap:anywhere]' : 'whitespace-pre',
        lineNumbers && '[&_[data-slot=code-block-line]]:before:me-4 [&_[data-slot=code-block-line]]:before:inline-block [&_[data-slot=code-block-line]]:before:min-w-6 [&_[data-slot=code-block-line]]:before:text-end [&_[data-slot=code-block-line]]:before:text-muted-foreground [&_[data-slot=code-block-line]]:before:content-[counter(line)]',
        'cn-code-block-content',
        className,
      )}
      {...rest}
    >
      <code data-slot='code-block-code' class={cn('block', !wrap && 'min-w-max')}>
        {value !== undefined || typeof children === 'string'
          ? lines().map((line, index) => <CodeBlockLine key={index}>{line}</CodeBlockLine>)
          : children}
      </code>
    </pre>
  )
}

type LineProps = JSX.IntrinsicElements['span'] & { variant?: 'default' | 'added' | 'removed' | 'highlighted' }

export function CodeBlockLine(props: LineProps) {
  const { children, class: classProp, className = classProp, variant = 'default', ...rest } = props
  const empty = children == null || children === '' || (Array.isArray(children) && !children.length)
  return (
    <span
      data-slot='code-block-line'
      data-variant={variant}
      class={cn(
        'block min-h-lh px-4 [counter-increment:line]',
        'data-[variant=added]:bg-emerald-500/15 data-[variant=removed]:bg-red-500/15 data-[variant=highlighted]:bg-primary/10',
        'cn-code-block-line',
        variant === 'added' && 'cn-code-block-line-variant-added',
        variant === 'removed' && 'cn-code-block-line-variant-removed',
        variant === 'highlighted' && 'cn-code-block-line-variant-highlighted',
        className,
      )}
      {...rest}
    >
      <span data-slot='code-block-line-content'>{empty ? '\n' : children}</span>
    </span>
  )
}

export function CodeBlockFooter(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='code-block-footer' class={cn('flex min-w-0 shrink-0 items-center gap-2 border-t px-4 py-2 text-xs text-muted-foreground', 'cn-code-block-footer', className)} {...rest} />
}
