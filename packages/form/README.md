# @fictjs/shadcn-form

Reactive field values and validation for Fict, backed by TanStack Form Core.
Use this package directly in a workspace or install the same source into a project
with the `use-form` registry hook. The hook includes no DOM or styling code.

```tsx
import { useForm } from '@fictjs/shadcn-form'
import { z } from 'zod'

export function Contact() {
  const form = useForm({
    defaultValues: { email: '' },
    schema: z.object({ email: z.email('Enter an email address') }),
    onSubmit: async ({ value, signal }) => {
      const response = await fetch('/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(value),
        signal,
      })
      if (!response.ok) throw new Error('Could not save')
    },
  })
  return (
    <form onSubmit={event => { void form.submit(event) }}>
      <label>
        Email
        <input value={form.value('email')} aria-describedby="email-error"
          onInput={event => form.setValue('email', event.currentTarget.value)} />
      </label>
      <span id="email-error">{form.error('email')}</span>
      <button disabled={form.submitting()}>Save</button>
      <output>{form.failure() ? 'Save failed' : form.submitted() ? 'Saved' : ''}</output>
    </form>
  )
}
```

- Use a synchronous Standard Schema validator such as Zod or Valibot.
  The callback receives the original input values, following TanStack Form semantics.
  Use the async submission callback for server validation.
- Changes revalidate after the first validation attempt. Set `validateOn: 'change'`
  to validate from the first edit. Use `issues()` for errors on the whole form.
- Use `form.control('email')` with `FormField` to pass a named value, a change
  handler and the first validation error to a custom control.
- Update nested fields by path, for example `form.setValue('emails[0].address', email)`.
  To change the array, supply an immutable updater to `setValue`.
- `reset(values?)` clears errors and replaces defaults when values are provided.
  Edits, reset and disposal abort pending submissions. Pass the supplied signal to
  network operations. A cancelled `submit()` resolves to `false` immediately,
  even if the callback keeps running. You can submit the edited values right
  away. `failure()` exposes a rejected submission for the current values.
- `useForm` releases its subscription on component disposal. Call `dispose()`
  yourself if you start a standalone binding with `createForm`.

## Form actions

Import `useFormAction` or `createFormAction` from `@fictjs/shadcn-form/action`.
The registry also distributes this entry separately as `use-form-action`.
It has no schema or form-core imports.

```tsx
import { useFormAction } from '@fictjs/shadcn-form/action'

export function Survey() {
  const action = useFormAction(async (previous, data, signal) => {
    const response = await fetch('/survey', { method: 'POST', body: data, signal })
    if (!response.ok) throw new Error('Try again')
    return previous + 1
  }, 0)
  return (
    <form onSubmit={event => { void action.submit(event) }} onReset={action.reset}>
      <input name="feedback" required />
      <button name="intent" value="send" disabled={action.pending()}>Send</button>
      <output>{action.error() ? 'Please retry' : action.state()}</output>
    </form>
  )
}
```

An application supplies the action and any server endpoint. The binding captures
the submitter and repeated values in `FormData`. It ignores duplicate submits
while a request is pending. Reset and disposal abort the current action,
settle the pending `dispatch()` or `submit()` and ignore any late response.
Pass the signal to `fetch` to cancel the underlying network request.
