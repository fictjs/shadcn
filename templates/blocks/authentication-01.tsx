import { useId } from '@fictjs/id'
import { onDestroy } from 'fict'
import { createSignal } from 'fict/advanced'
import { Command, Github } from 'lucide'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogPortal, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldSeparator } from '@/components/ui/field'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'

export function Authentication01Block() {
  const hint = useId()
  const login = createSignal(false)
  const busy = createSignal('')
  const notice = createSignal('')
  const policy = createSignal('')
  const open = () => Boolean(policy())
  let timer: ReturnType<typeof setTimeout> | undefined
  onDestroy(() => clearTimeout(timer))

  function signIn(provider: 'email' | 'GitHub') {
    if (busy()) return
    notice('')
    busy(provider)
    // Replace this local loading state with your sign-in handler.
    timer = setTimeout(() => {
      busy('')
      notice(provider === 'email' ? 'Demo complete. No email was sent.' : 'Demo complete. GitHub is not connected.')
    }, 800)
  }
  return (
    <main class="relative mx-auto grid min-h-svh w-full min-w-0 grid-cols-1 lg:grid-cols-2">
      <aside class="hidden flex-col justify-between gap-12 bg-primary/5 p-10 lg:flex">
        <div class="flex items-center gap-2 text-lg font-medium"><Icon icon={Command} /> Acme Inc</div>
        <figure class="max-w-lg space-y-3">
          <blockquote class="text-xl leading-relaxed text-balance">
            “I use the same building blocks for a quick prototype and the product our customers use every day.”
          </blockquote>
          <figcaption class="text-sm text-muted-foreground">Sofia Davis</figcaption>
        </figure>
      </aside>
      <section class="relative grid min-w-0 place-items-center px-4 py-24 sm:px-8">
        <Button variant="ghost" class="absolute end-4 top-4" disabled={!!busy()} onClick={() => { login(!login()); notice('') }}>
          {login() ? 'Create an account' : 'Login'}
        </Button>
        <div class="grid w-full min-w-0 max-w-sm gap-6">
          <div class="grid gap-2 text-center">
            <h1 class="text-2xl font-semibold tracking-tight">{login() ? 'Welcome back' : 'Create an account'}</h1>
            <p class="text-sm text-muted-foreground">
              {login() ? 'Enter your email to sign in' : 'Enter your email below to create your account'}
            </p>
          </div>
          <form aria-busy={!!busy()} onSubmit={event => { event.preventDefault(); signIn('email') }}>
            <FieldGroup>
              <Field>
                <FieldLabel class="grid">
                  <span class="sr-only">Email</span>
                  <Input name="email" type="email" required autoComplete="email" autoCapitalize="none"
                    placeholder="name@example.com" aria-describedby={hint()} disabled={!!busy()} />
                </FieldLabel>
              </Field>
              <Field>
                <Button type="submit" disabled={!!busy()}>
                  {busy() === 'email' && <Spinner aria-hidden="true" />} Sign In with Email
                </Button>
              </Field>
              <FieldSeparator>Or continue with</FieldSeparator>
              <Button variant="outline" type="button" disabled={!!busy()} onClick={() => signIn('GitHub')}>
                {busy() === 'GitHub' ? <Spinner aria-hidden="true" /> : <Icon icon={Github} size={16} />} GitHub
              </Button>
            </FieldGroup>
          </form>
          <FieldDescription class="px-4 text-center">
            By continuing, you agree to our{' '}
            <button type="button" class="underline underline-offset-4" onClick={() => policy('Terms of Service')}>Terms of Service</button>
            {' '}and{' '}
            <button type="button" class="underline underline-offset-4" onClick={() => policy('Privacy Policy')}>Privacy Policy</button>.
          </FieldDescription>
          <div class="grid gap-1 text-center text-xs text-muted-foreground">
            <p id={hint()}>Local demo. No account will be created.</p>
            <output class="min-h-4">{notice()}</output>
          </div>
        </div>
      </section>
      <Dialog open={open} onOpenChange={next => { if (!next) policy('') }}>
        <DialogPortal>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{policy()}</DialogTitle>
              <DialogDescription>
                {policy() === 'Privacy Policy'
                  ? 'This example runs in your browser. It does not send or store your email.'
                  : 'This example demonstrates the form only. It does not create an account.'}
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </DialogPortal>
      </Dialog>
    </main>
  )
}
