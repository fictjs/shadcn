import type { JSX } from 'fict'
import { cn } from '@/lib/cn'

type DivProps = JSX.IntrinsicElements['div']

export function ExampleWrapper(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <div class="w-full bg-muted dark:bg-background">
      <div data-slot="example-wrapper"
        class={cn('mx-auto grid min-h-screen w-full max-w-5xl min-w-0 content-center items-start gap-8 px-2 py-4 sm:p-6 md:grid-cols-2 lg:p-12 2xl:max-w-6xl', className)}
        {...rest} />
    </div>
  )
}

export function Example(props: DivProps & { containerClassName?: string }) {
  const { title, children, class: classProp, className = classProp, containerClassName, ...rest } = props
  return (
    <div data-slot="example"
      class={cn('mx-auto flex w-full max-w-lg min-w-0 flex-col gap-1 self-stretch lg:max-w-none', containerClassName)}
      {...rest}>
      {title && <div class="px-1.5 py-2 text-xs font-medium text-muted-foreground">{title}</div>}
      <div data-slot="example-content"
        class={cn(
          'flex min-w-0 flex-1 flex-col items-start gap-6 rounded-xl bg-card p-12 text-card-foreground',
          "max-sm:p-3 sm:max-lg:p-6 max-sm:*:max-w-full max-sm:[&>div:not([class*='w-'])]:w-full",
          className,
        )}>
        {children}
      </div>
    </div>
  )
}
