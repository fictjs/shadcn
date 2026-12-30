import type { JSX } from 'fict'
import { Questionnaire as Primitive } from '@fictjs/shadcn-primitives/questionnaire'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/cn'

type ButtonOptions = Pick<NonNullable<Parameters<typeof buttonVariants>[0]>, 'size' | 'variant'>

export function Questionnaire(props: Parameters<typeof Primitive.Root>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <Primitive.Root
      data-slot='questionnaire'
      class={cn('flex w-full flex-col gap-4 text-sm', 'cn-questionnaire', className)}
      {...rest}
    />
  )
}

export function QuestionnaireProgress(props: Parameters<typeof Primitive.Progress>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <Primitive.Progress
      data-slot='questionnaire-progress'
      class={cn('text-xs font-medium text-muted-foreground tabular-nums', 'cn-questionnaire-progress', className)}
      {...rest}
    />
  )
}

export function QuestionnaireItem(props: Parameters<typeof Primitive.Item>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <Primitive.Item
      data-slot='questionnaire-item'
      class={cn('min-w-0 space-y-3 outline-none', 'cn-questionnaire-item', className)}
      {...rest}
    />
  )
}

export function QuestionnaireTitle(props: Parameters<typeof Primitive.Title>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <Primitive.Title
      data-slot='questionnaire-title'
      class={cn('text-base font-semibold tracking-tight', 'cn-questionnaire-title', className)}
      {...rest}
    />
  )
}

export function QuestionnaireDescription(props: Parameters<typeof Primitive.Description>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <Primitive.Description
      data-slot='questionnaire-description'
      class={cn('text-sm text-muted-foreground', 'cn-questionnaire-description', className)}
      {...rest}
    />
  )
}

export function QuestionnaireChoices(props: Parameters<typeof Primitive.Choices>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <Primitive.Choices
      data-slot='questionnaire-choices'
      class={cn('grid gap-2', 'cn-questionnaire-choices', className)}
      {...rest}
    />
  )
}

export function QuestionnaireChoiceDescription(props: JSX.IntrinsicElements['span']) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <span
      data-slot='questionnaire-choice-description'
      class={cn('mt-0.5 text-xs font-normal text-muted-foreground', 'cn-questionnaire-choice-description', className)}
      {...rest}
    />
  )
}

export function QuestionnaireInput(props: Parameters<typeof Primitive.Input>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <div data-slot='questionnaire-input-wrapper' class={cn('group/questionnaire-input relative min-w-0', 'cn-questionnaire-input-wrapper')}>
      <Primitive.Input
        data-slot='questionnaire-input'
        class={cn('h-10 w-full rounded-lg border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive disabled:opacity-50', 'cn-questionnaire-input', className)}
        {...rest}
      />
    </div>
  )
}

export function QuestionnaireError(props: Parameters<typeof Primitive.Error>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <Primitive.Error
      data-slot='questionnaire-error'
      class={cn('text-sm text-destructive', 'cn-questionnaire-error', className)}
      {...rest}
    />
  )
}

export function QuestionnaireActions(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <div
      data-slot='questionnaire-actions'
      class={cn('flex items-center justify-end gap-2 border-t pt-4', 'cn-questionnaire-actions', className)}
      {...rest}
    />
  )
}

export function QuestionnairePrevious(props: Parameters<typeof Primitive.Previous>[0] & ButtonOptions) {
  const { size = 'sm', variant = 'outline', class: classProp, className = classProp, ...rest } = props
  return (
    <Primitive.Previous
      data-slot='questionnaire-previous'
      class={cn(buttonVariants({ size, variant }), 'me-auto [&[hidden]]:hidden', className)}
      {...rest}
    />
  )
}

export function QuestionnaireSkip(props: Parameters<typeof Primitive.Skip>[0] & ButtonOptions) {
  const { size = 'sm', variant = 'ghost', class: classProp, className = classProp, ...rest } = props
  return (
    <Primitive.Skip
      data-slot='questionnaire-skip'
      class={cn(buttonVariants({ size, variant }), '[&[hidden]]:hidden', className)}
      {...rest}
    />
  )
}

export function QuestionnaireNext(props: Parameters<typeof Primitive.Next>[0] & ButtonOptions) {
  const { size = 'sm', variant = 'default', class: classProp, className = classProp, ...rest } = props
  return (
    <Primitive.Next
      data-slot='questionnaire-next'
      class={cn(buttonVariants({ size, variant }), '[&[hidden]]:hidden', className)}
      {...rest}
    />
  )
}

export function QuestionnaireSubmit(props: Parameters<typeof Primitive.Submit>[0] & ButtonOptions) {
  const { size = 'sm', variant = 'default', class: classProp, className = classProp, ...rest } = props
  return (
    <Primitive.Submit
      data-slot='questionnaire-submit'
      class={cn(buttonVariants({ size, variant }), '[&[hidden]]:hidden', className)}
      {...rest}
    />
  )
}

export function QuestionnaireChoice(props: Parameters<typeof Primitive.Choice>[0]) {
  const { class: classProp, className = classProp, children, ...rest } = props
  return (
    <Primitive.Choice
      data-slot='questionnaire-choice'
      class={cn(
        'group/questionnaire-choice relative flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border p-3 text-start transition-colors',
        'hover:bg-muted/50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring data-[checked]:border-primary data-[checked]:bg-muted',
        'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        'cn-questionnaire-choice',
        className,
      )}
      {...rest}
    >
      <Primitive.ChoiceInput
        data-slot='questionnaire-choice-input'
        class='absolute start-3 top-3.5 z-10 size-4 cursor-pointer opacity-0'
      />
      <span
        data-slot='questionnaire-choice-indicator'
        aria-hidden='true'
        class={cn('pointer-events-none mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input group-data-[type=radio]/questionnaire-choice:rounded-full group-data-[checked]/questionnaire-choice:border-primary group-data-[checked]/questionnaire-choice:bg-primary group-data-[checked]/questionnaire-choice:text-primary-foreground', 'cn-questionnaire-choice-indicator')}
      >
        <span
          data-slot='questionnaire-choice-indicator-dot'
          class={cn('hidden size-1.5 rounded-full bg-current group-data-[type=radio]/questionnaire-choice:group-data-[checked]/questionnaire-choice:block', 'cn-questionnaire-choice-indicator-dot')}
        />
        <svg
          data-slot='questionnaire-choice-indicator-check'
          class={cn('hidden size-3.5 group-data-[type=checkbox]/questionnaire-choice:group-data-[checked]/questionnaire-choice:block', 'cn-questionnaire-choice-indicator-check')}
          viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3' stroke-linecap='round'
        >
          <path d='m5 12 4 4L19 6' />
        </svg>
      </span>
      <Primitive.ChoiceLabel data-slot='questionnaire-choice-label' class={cn('flex flex-1 flex-col text-sm font-medium', 'cn-questionnaire-choice-content')}>
        {children}
      </Primitive.ChoiceLabel>
      <Primitive.ChoiceShortcut data-slot='questionnaire-choice-shortcut' class={cn('ms-auto rounded border px-1.5 font-mono text-xs text-muted-foreground', 'cn-questionnaire-shortcut')} />
    </Primitive.Choice>
  )
}
