import { blockSource } from './source-template'

type Layout = 1 | 2 | 3 | 4 | 5
const layouts = [1, 2, 3, 4, 5] as const
const descriptions = ['centered card', 'split cover', 'muted background', 'illustrated card', 'email and social providers']
const providers = [['Google'], ['GitHub'], ['Apple', 'Google'], ['Apple', 'Google', 'Meta'], ['Apple', 'Google']]

function indent(text: string, spaces: number) {
  return text.replace(/^(?=.)/gm, ' '.repeat(spaces))
}

// A self-contained cover keeps copied blocks usable in offline projects.
const cover = `<div aria-hidden="true" class="relative hidden overflow-hidden bg-slate-950 md:block">
  <div class="absolute inset-0 bg-linear-to-tr from-indigo-950 via-violet-800 to-amber-200" />
  <div class="absolute inset-x-8 top-1/4 aspect-square rounded-full bg-linear-to-t from-transparent to-white/60" />
  <div class="absolute inset-x-0 bottom-0 h-1/3 bg-slate-950/20 backdrop-blur-xl" />
</div>`

function frame(layout: Layout, form: string) {
  if (layout === 2) return `<div class="grid min-h-svh w-full md:grid-cols-2">
  <div class="grid place-items-center p-6">
${indent(form, 4)}
  </div>
${indent(cover, 2)}
</div>`
  const inner = layout === 5 ? form : layout === 4
    ? `<Card class="grid w-full max-w-4xl overflow-hidden md:grid-cols-2">
  <div class="grid place-items-center p-6 sm:p-10">
${indent(form, 4)}
  </div>
${indent(cover, 2)}
</Card>`
    : `<Card class="w-full max-w-sm p-6">
${indent(form, 2)}
</Card>`
  return `<div class="grid min-h-svh w-full place-items-center p-5${layout === 3 || layout === 4 ? ' bg-muted' : ''}">
${indent(inner, 2)}
</div>`
}

function auth(kind: 'login' | 'signup', layout: Layout) {
  const register = kind === 'signup'
  const emailOnly = layout === 5
  const confirm = register && !emailOnly
  const title = register ? 'Create an account' : 'Welcome back'
  const submit = register ? 'Create account' : 'Log in'
  const social = providers[layout - 1].map(provider =>
    `<Button type="button" variant="outline" disabled={busy()} onClick={() => run('${provider}')}>Continue with ${provider}</Button>`,
  ).join('\n')
  const fullName = confirm && layout !== 4 ? `<Field>
  <FieldLabel for={id() + '-name'}>Full name</FieldLabel>
  <Input id={id() + '-name'} name="name" autoComplete="name" placeholder="Alex Morgan" required />
</Field>` : ''
  const email = `<Field>
  <FieldLabel for={id() + '-email'}>Email</FieldLabel>
  <Input id={id() + '-email'} name="email" type="email" autoComplete="email" placeholder="alex@example.com" required />
</Field>`
  const password = emailOnly ? '' : `<Field>
  <div class="flex items-center justify-between">
    <FieldLabel for={id() + '-password'}>Password</FieldLabel>${register ? '' : `
    <button type="button" class="text-xs underline" onClick={() => run('reset')}>Forgot password?</button>`}
  </div>
  <Input id={id() + '-password'} type="password" name="password" autoComplete="${register ? 'new' : 'current'}-password"${register ? ' minLength={8}' : ''} required />${register ? `
  <FieldDescription>Use at least 8 characters.</FieldDescription>` : ''}
</Field>`
  const confirmation = confirm ? `<Field data-invalid={mismatch()}>
  <FieldLabel for={id() + '-confirm'}>Confirm password</FieldLabel>
  <Input id={id() + '-confirm'} name="confirmation" type="password" autoComplete="new-password" required
    aria-invalid={mismatch()} aria-describedby={mismatch() ? id() + '-error' : undefined} />
  {mismatch() && <FieldError id={id() + '-error'}>Passwords do not match.</FieldError>}
</Field>` : ''
  const actions = [fullName, email, password, confirmation,
    `<Button type="submit" disabled={busy()}>{busy() ? 'Please wait…' : '${emailOnly ? 'Continue with email' : submit}'}</Button>`,
  ].filter(Boolean).join('\n')
  const separator = '<FieldSeparator>Or</FieldSeparator>'
  const fields = layout === 3 || emailOnly ? [social, separator, actions] : [actions, separator, social]
  const form = `<form method="post" aria-label="${title}" class="grid w-full max-w-sm gap-6" onSubmit={submit}
  onInput={() => { message('')${confirm ? '; mismatch(false)' : ''} }}>
  <div class="space-y-1 text-center">
    <h2 class="text-2xl font-semibold tracking-tight">${title}</h2>
    <FieldDescription>${emailOnly ? 'Choose a provider or continue with your email.' : register ? 'Enter your details to get started.' : 'Enter your email and password to log in.'}</FieldDescription>
  </div>
  <FieldGroup class="gap-4">
${indent(fields.join('\n'), 4)}
  </FieldGroup>
  <FieldDescription class="text-center">
    ${register ? 'Already have an account?' : 'New here?'}{' '}
    <button type="button" class="text-foreground underline" onClick={() => run('${register ? 'login' : 'signup'}')}>${register ? 'Log in' : 'Sign up'}</button>
  </FieldDescription>
  <p role="status" class="text-center text-sm text-muted-foreground">{message()}</p>
</form>`
  const functionName = register ? 'Signup' : 'Login'
  const source = `import { useId } from '@fictjs/id'
import { createSignal } from 'fict/advanced'
import { Button } from '@/components/ui/button'
${[1, 3, 4].includes(layout) ? "import { Card } from '@/components/ui/card'\n" : ''}import { Field, FieldDescription, ${confirm ? 'FieldError, ' : ''}FieldGroup, FieldLabel, FieldSeparator } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

type Options = {
  onSubmit?: (data: FormData) => Promise<void> | void
  onAction?: (action: string) => Promise<void> | void
}

export function ${functionName}0${layout}Block(props: Options = {}) {
  const id = useId()
  const busy = createSignal(false)
  const message = createSignal('')${confirm ? "\n  const mismatch = createSignal(false)" : ''}

  async function run(action: string, data?: FormData) {
    if (busy()) return
    busy(true)
    message('')
    try {
      if (data && props.onSubmit) await props.onSubmit(data)
      else if (!data && props.onAction) await props.onAction(action)
      else message('Demo only. Connect a handler for ' + action + '.')
    } catch {
      message('Unable to continue. Please try again.')
    } finally {
      busy(false)
    }
  }

  function submit(event: SubmitEvent) {
    event.preventDefault()
    const form = event.currentTarget as HTMLFormElement
    const data = new FormData(form)${confirm ? `
    if (data.get('password') !== data.get('confirmation')) {
      mismatch(true)
      form.querySelector<HTMLInputElement>('[name=confirmation]')?.focus()
      return
    }
    data.delete('confirmation')` : ''}
    void run('${emailOnly ? 'email' : kind}', data)
  }

  return (
${indent(frame(layout, form), 4)}
  )
}
`
  return blockSource(kind + '-0' + layout, functionName + ' with ' + descriptions[layout - 1], source, ['@fictjs/id'])
}

export const authBlocks = [
  ...layouts.map(layout => auth('login', layout)),
  ...layouts.map(layout => auth('signup', layout)),
  ...layouts.map(otp),
]

function otp(layout: Layout) {
  const grouped = layout === 1 || layout === 3 || layout === 4
  const size = layout === 5 ? 4 : 6
  const fields = grouped ? `<InputOTPGroup class="gap-1">
  {[0, 1, 2].map(i => <InputOTPSlot key={i} class="size-8 sm:size-10" index={i} />)}
</InputOTPGroup>
<InputOTPSeparator />
<InputOTPGroup class="gap-1">
  {[3, 4, 5].map(i => <InputOTPSlot key={i} class="size-8 sm:size-10" index={i} />)}
</InputOTPGroup>` : `<InputOTPGroup class="gap-1">
  {Array.from({ length: ${size} }, (_, i) => <InputOTPSlot key={i} class="size-8 sm:size-10" index={i} />)}
</InputOTPGroup>`
  const form = `<form method="post" aria-label="Verify code" class="grid w-full max-w-sm gap-5 text-center" onSubmit={verify}>
  <h2 class="text-2xl font-semibold tracking-tight">Check your messages</h2>
  <Field>
    <FieldLabel class="justify-center" for={id()}>Enter your ${size}-digit code</FieldLabel>
    <InputOTP name="code" class="justify-center gap-1" required pattern={REGEXP_ONLY_DIGITS}
      disabled={busy()} maxLength={${size}} onValueChange={value => { if (value) message('') }}>
${indent(fields.replace('index={i}', "id={i === 0 ? id() : undefined} index={i}"), 6)}
    </InputOTP>
  </Field>
  <Button type="submit" disabled={busy()}>Verify</Button>
  <Button type="button" variant="link" disabled={busy()} onClick={resend}>Resend code</Button>
  <p role="status" class="text-sm text-muted-foreground">{message()}</p>
</form>`
  const source = `import { useId } from '@fictjs/id'
import { createSignal } from 'fict/advanced'
import { Button } from '@/components/ui/button'
${[1, 3, 4].includes(layout) ? "import { Card } from '@/components/ui/card'\n" : ''}import { Field, FieldLabel } from '@/components/ui/field'
import { InputOTP, InputOTPGroup, ${grouped ? 'InputOTPSeparator, ' : ''}InputOTPSlot, REGEXP_ONLY_DIGITS } from '@/components/ui/input-otp'

type Options = {
  onVerify?: (code: string) => Promise<void> | void
  onResend?: () => Promise<void> | void
}

export function Otp0${layout}Block(props: Options = {}) {
  const id = useId()
  const busy = createSignal(false)
  const message = createSignal('')

  async function verify(event: SubmitEvent) {
    event.preventDefault()
    if (busy()) return
    const code = new FormData(event.currentTarget as HTMLFormElement).get('code')
    if (typeof code !== 'string' || code.length !== ${size} || !REGEXP_ONLY_DIGITS.test(code)) {
      message('Enter all ${size} digits.')
      return
    }
    busy(true)
    try {
      if (props.onVerify) {
        await props.onVerify(code)
        message('Code verified.')
      } else message('Demo only. Connect a verification handler.')
    } catch {
      message('Unable to verify. Please try again.')
    } finally {
      busy(false)
    }
  }

  async function resend(event: MouseEvent) {
    if (busy()) return
    const form = (event.currentTarget as HTMLButtonElement).form
    busy(true)
    try {
      if (props.onResend) {
        await props.onResend()
        form?.reset()
        message('New code sent.')
      } else message('Demo only. Connect a resend handler.')
    } catch {
      message('Unable to send. Please try again.')
    } finally {
      busy(false)
    }
  }

  return (
${indent(frame(layout, form), 4)}
  )
}
`
  const variant = layout === 5 ? 'compact entry' : descriptions[layout - 1]
  return blockSource('otp-0' + layout, size + '-digit verification with ' + variant, source, ['@fictjs/id'])
}
