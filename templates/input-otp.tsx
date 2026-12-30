import { createContext, useContext, type JSX } from 'fict'
import { unstable_OneTimePasswordField as OTP } from '@fictjs/radix-ui'

import { MinusIcon } from '@/lib/component-icons'
import { cn } from '@/lib/cn'
import { useRootDirection } from '@/components/ui/direction'

export const REGEXP_ONLY_DIGITS = /^\d+$/
export const REGEXP_ONLY_CHARS = /^[a-zA-Z]+$/
export const REGEXP_ONLY_DIGITS_AND_CHARS = /^[a-zA-Z0-9]+$/

type DivProps = JSX.IntrinsicElements['div']
type InputOTPProps = Omit<Parameters<typeof OTP.Root>[0], 'onChange' | 'validationType' | 'sanitizeValue'> & {
  /** The input id labels the first character. Use containerId for the entire group. */
  containerId?: string
  containerClass?: string
  containerClassName?: string
  maxLength?: number
  pattern?: RegExp | string
  required?: boolean
  onChange?: (value: string) => void
  onComplete?: (value: string) => void
  pasteTransformer?: (value: string) => string
}

function createRules(props: InputOTPProps) {
  const limit = () => Math.max(1, Math.floor(props.maxLength || 6))
  let previousPattern: InputOTPProps['pattern']
  let matcher: RegExp | undefined
  let paste: string | undefined
  function accept(character: string) {
    const pattern = props.pattern
    if (!pattern) return !/\s/.test(character)
    // Stateful global/sticky regexes must not alternate between matching and failing.
    if (!matcher || pattern !== previousPattern) {
      matcher = typeof pattern === 'string' ? new RegExp(pattern) : new RegExp(pattern.source, pattern.flags.replace(/[gy]/g, ''))
      previousPattern = pattern
    }
    return matcher.test(character)
  }
  const sanitize = (source: string) => {
    const value = paste ?? source
    paste = undefined
    return [...value].filter(accept).slice(0, limit()).join('')
  }
  let previous = sanitize(typeof props.defaultValue === 'string' ? props.defaultValue : '')
  function change(next: string) {
    const value = next.slice(0, limit())
    const complete = previous !== value && value.length === limit()
    previous = value
    props.onValueChange?.(value)
    props.onChange?.(value)
    if (complete) props.onComplete?.(value)
  }
  function preparePaste(event: ClipboardEvent) {
    if (!props.pasteTransformer || event.defaultPrevented) return
    paste = props.pasteTransformer(event.clipboardData?.getData('text') ?? '')
    queueMicrotask(() => { paste = undefined })
  }
  return { limit, accept, sanitize, change, preparePaste, props }
}

const InputOTPContext = createContext<ReturnType<typeof createRules> | null>(null)

export function InputOTP(props: InputOTPProps) {
  const direction = useRootDirection(() => props.dir)
  const rules = createRules(props)
  const {
    children, class: classProp, className = classProp, containerClass, containerClassName, id, containerId, pattern, required, maxLength, onChange,
    onValueChange, onComplete, pasteTransformer, onPaste, ...rest
  } = props
  return (
    <InputOTPContext.Provider value={rules}>
      <OTP.Root
        data-slot='input-otp'
        id={containerId}
        validationType='none'
        sanitizeValue={rules.sanitize}
        onValueChange={rules.change}
        onPaste={event => {
          onPaste?.(event)
          const target = event.target as HTMLInputElement
          if (target.disabled || target.readOnly) event.preventDefault()
          else rules.preparePaste(event)
        }}
        class={cn('flex min-w-0 max-w-full items-center gap-2 max-sm:gap-1 has-[:disabled]:opacity-50', containerClassName, containerClass, 'cn-input-otp', className)}
        {...rest}
        dir={direction()}
      >
        {children}
        <OTP.HiddenInput />
      </OTP.Root>
    </InputOTPContext.Provider>
  )
}

export function InputOTPGroup(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='input-otp-group' class={cn('flex min-w-0 items-center gap-2 max-sm:gap-1', 'cn-input-otp-group', className)} {...rest} />
}

type SlotProps = Parameters<typeof OTP.Input>[0] & { index: number; total?: number; disabled?: boolean }

// The primitive moves to the previous index on ArrowLeft in both directions.
// Keep its input, paste, deletion and vertical navigation handlers intact.
function moveHorizontally(event: KeyboardEvent, input: HTMLInputElement) {
  if (event.defaultPrevented || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
  const root = input.closest<HTMLElement>('[data-slot=input-otp]')
  if (!root) return
  event.preventDefault()
  const slots = Array.from(root.querySelectorAll<HTMLInputElement>('input[data-otp-index]:enabled'))
    .filter(node => node.closest('[data-slot=input-otp]') === root)
    .sort((a, b) => Number(a.dataset.otpIndex) - Number(b.dataset.otpIndex))
  const index = slots.indexOf(input)
  const forward = (event.key === 'ArrowRight') !== (root.dir === 'rtl')
  const next = slots[index + (forward ? 1 : -1)]
  if (next) next.focus()
  else input.select()
}

export function InputOTPSlot(props: SlotProps) {
  const rules = useContext(InputOTPContext)
  if (!rules) throw new Error('InputOTPSlot must be used inside InputOTP')
  const { class: classProp, className = classProp, index, total, onInput, onBeforeInput, onKeyDown, disabled, ...rest } = props
  const mode = () => rules.props.inputMode ?? (rules.props.pattern && rules.accept('a') ? 'text' : 'numeric')
  const slotProps = disabled ? { ...rest, disabled: true } : rest
  const reject = (text: string | null) => !!text && text.length === 1 && !rules.accept(text)
  return (
    <OTP.Input
      index={index}
      id={index === 0 ? rules.props.id : undefined}
      data-otp-index={index}
      data-slot='input-otp-slot'
      aria-label={'Character ' + (index + 1) + ' of ' + (total ?? rules.limit())}
      aria-invalid={rules.props['aria-invalid']}
      required={rules.props.required}
      inputMode={mode()}
      class={cn('size-10 min-w-0 rounded-md border border-input bg-background text-center text-sm font-semibold shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring aria-invalid:border-destructive', 'cn-input-otp-slot', className)}
      onKeyDown={event => {
        onKeyDown?.(event)
        moveHorizontally(event, event.currentTarget)
      }}
      onBeforeInput={event => {
        onBeforeInput?.(event)
        if (disabled || reject((event as InputEvent).data)) event.preventDefault()
      }}
      onInput={event => {
        onInput?.(event)
        if (disabled || reject(event.currentTarget.value)) {
          event.preventDefault()
          event.currentTarget.value = ''
        }
      }}
      {...slotProps}
    />
  )
}

export function InputOTPSeparator(props: DivProps) {
  const { class: classProp, className = classProp, children, ...rest } = props
  return (
    <div role='separator' data-slot='input-otp-separator' class={cn('shrink-0 text-muted-foreground', 'cn-input-otp-separator', className)} {...rest}>
      {children ?? <MinusIcon class='size-4' />}
    </div>
  )
}
