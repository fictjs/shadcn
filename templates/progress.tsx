import { createContext, onDestroy, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { useId } from '@fictjs/id'
import { Progress as ProgressPrimitive } from '@fictjs/radix-ui'

import { cn } from '@/lib/cn'

type RootProps = Parameters<typeof ProgressPrimitive.Root>[0]
type ProgressProps = RootProps & { indicatorClass?: string }

function progressState(props: ProgressProps) {
  const label = createSignal<string | undefined>(undefined)
  const max = () => {
    const upper = typeof props.max === 'function' ? props.max() : props.max
    return typeof upper === 'number' && upper > 0 ? upper : 100
  }
  const value = () => {
    const raw = typeof props.value === 'function' ? props.value() : props.value
    const current = props.value === undefined ? 0 : raw
    return typeof current === 'number' && Number.isFinite(current) && current >= 0 && current <= max() ? current : null
  }
  const percentage = () => (value() ?? 0) * 100 / max()
  const format = () => {
    const current = value()
    return current === null ? '' : props.getValueLabel?.(current, max()) ?? Math.round(percentage()) + '%'
  }
  return { label, value, max, percentage, format }
}

const ProgressContext = createContext<ReturnType<typeof progressState> | null>(null)

function useProgress() {
  const context = useContext(ProgressContext)
  if (!context) throw new Error('Progress parts require a Progress root')
  return context
}

function hasTrack(children: FictNode): boolean {
  if (Array.isArray(children)) return children.some(hasTrack)
  return !!children && typeof children === 'object' && 'type' in children &&
    (children.type === ProgressTrack || children.type === ProgressIndicator)
}

export function Progress(props: ProgressProps) {
  const state = untrack(() => progressState(props))
  const { class: classProp, className = classProp, indicatorClass, value = 0, max = 100, children, ...rest } = props
  return (
    <ProgressContext.Provider value={state}>
      <ProgressPrimitive.Root
        data-slot='progress'
        value={value}
        max={max}
        aria-labelledby={props['aria-label'] ? undefined : state.label()}
        class={cn(
          'relative w-full',
          children == null ? 'overflow-hidden' : 'flex flex-wrap items-center gap-2',
          children == null && 'cn-progress h-2 rounded-full bg-secondary',
          className,
        )}
        {...rest}
      >
        {children ?? <ProgressIndicator class={indicatorClass} />}
        {children != null && !hasTrack(children) ? (
          <ProgressTrack><ProgressIndicator class={indicatorClass} /></ProgressTrack>
        ) : null}
      </ProgressPrimitive.Root>
    </ProgressContext.Provider>
  )
}

export function ProgressTrack(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='progress-track' class={cn('relative flex h-2 w-full overflow-hidden rounded-full bg-secondary', 'cn-progress-track', className)} {...rest} />
}

export function ProgressIndicator(props: Parameters<typeof ProgressPrimitive.Indicator>[0]) {
  const state = useProgress()
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <ProgressPrimitive.Indicator
      data-slot='progress-indicator'
      class={cn('h-full w-full flex-1 bg-primary transition-transform', 'cn-progress-indicator', className)}
      style={{ transform: 'translateX(-' + String(100 - state.percentage()) + '%)' }}
      {...rest}
    />
  )
}

export function ProgressLabel(props: JSX.IntrinsicElements['span']) {
  const state = useProgress()
  const generated = useId()
  const { class: classProp, className = classProp, ...rest } = props
  const id = untrack(() => props.id ?? generated())
  state.label(id)
  onDestroy(() => state.label(undefined))
  return <span data-slot='progress-label' id={id} class={cn('text-sm font-medium', 'cn-progress-label', className)} {...rest} />
}

type ValueProps = Omit<JSX.IntrinsicElements['span'], 'children'> & {
  children?: FictNode | ((value: number | null, formatted: string) => FictNode)
}

export function ProgressValue(props: ValueProps) {
  const state = useProgress()
  const { children, class: classProp, className = classProp, ...rest } = props
  return (
    <span data-slot='progress-value' class={cn('ms-auto text-sm text-muted-foreground tabular-nums', 'cn-progress-value', className)} {...rest}>
      {typeof children === 'function' ? children(state.value(), state.format()) : children ?? state.format()}
    </span>
  )
}
