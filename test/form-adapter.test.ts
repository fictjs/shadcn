import { createEffect, createRoot } from 'fict'
import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { createForm, useForm } from '../packages/form/src'

const schema = z.object({
  title: z.string().min(3, 'Enter a title'),
  emails: z.array(z.object({ address: z.email('Enter a valid email') })).min(1, 'Add an address'),
})

function setup(onSubmit = vi.fn()) {
  return createForm({
    defaultValues: { title: '', emails: [{ address: '' }] },
    schema,
    onSubmit,
  })
}

describe('Fict form binding', () => {
  it('runs submit validation again after edits including nested array fields', async () => {
    const onSubmit = vi.fn()
    const form = setup(onSubmit)
    const event = { preventDefault: vi.fn() }
    expect(form.dirty()).toBe(false)
    expect(form.error('title')).toBeUndefined()
    expect(await form.submit(event)).toBe(false)
    expect(event.preventDefault).toHaveBeenCalledOnce()
    expect(form.error('title')).toBe('Enter a title')
    expect(form.error('emails[0].address')).toBe('Enter a valid email')
    form.setValue('title', 'Bug report')
    expect(form.error('title')).toBeUndefined()
    form.setValue('emails', previous => [...previous, { address: 'a@example.com' }])
    form.setValue('emails', previous => previous.slice(1))
    expect(form.value('emails[0].address')).toBe('a@example.com')
    expect(form.issues('emails[0].address')).toEqual([])
    expect(form.dirty()).toBe(true)
    expect(await form.submit()).toBe(true)
    expect(onSubmit).toHaveBeenCalledOnce()
    expect(onSubmit.mock.calls[0][0].value).toEqual(form.values())
    expect(form.submitted()).toBe(true)
    form.setValue('emails', [])
    expect(form.error('emails')).toBe('Add an address')
    expect(form.submitted()).toBe(false)
    form.reset()
    expect(form.dirty()).toBe(false)
    expect(form.values()).toEqual({ title: '', emails: [{ address: '' }] })
    expect(form.error('emails')).toBeUndefined()
    form.dispose()
  })

  it('exposes a stable field controller across edits and reset', () => {
    const form = setup()
    const field = form.control('title')
    expect(field.name).toBe('title')
    form.validate()
    expect(field.error).toBe('Enter a title')
    field.onChange('Updated')
    field.onChange(value => value.toUpperCase())
    expect(field.error).toBeUndefined()
    expect(form.value('title')).toBe('UPDATED')
    form.reset()
    expect(field.value).toBe('')
    form.dispose()
  })

  it('tracks field state, supports immediate checks and disposes with its owner', async () => {
    const changes: string[] = []
    const root = createRoot(() => {
      const form = useForm({
        defaultValues: { title: 'first', emails: [{ address: 'hello@example.com' }] },
        schema,
        validateOn: 'change',
      })
      createEffect(() => { changes.push(form.error('title') ?? form.value('title')) })
      return form
    })
    const form = root.value
    form.setValue('title', '')
    expect(changes.at(-1)).toBe('Enter a title')
    expect(form.validate()).toBe(false)
    form.reset({ title: 'second', emails: [] })
    expect(changes.at(-1)).toBe('second')
    root.dispose()
    form.setValue('title', 'third')
    expect(form.value('title')).toBe('second')
    expect(await form.submit()).toBe(false)
  })

  it('cancels on reset and ignores old completions, duplicate submits and late failures', async () => {
    let finish!: () => void
    let started!: () => void
    const pending = new Promise<void>(resolve => { finish = resolve })
    const running = new Promise<void>(resolve => { started = resolve })
    const onSubmit = vi.fn<(event: { signal: AbortSignal }) => Promise<void>>(() => { started(); return pending })
    const form = createForm({ defaultValues: { name: 'first' }, onSubmit })
    const first = form.submit()
    await running
    expect(form.submitting()).toBe(true)
    expect(await form.submit()).toBe(false)
    expect(onSubmit).toHaveBeenCalledOnce()
    form.reset({ name: 'second' })
    expect(form.submitting()).toBe(false)
    expect(onSubmit.mock.calls[0][0].signal.aborted).toBe(true)
    finish()
    expect(await first).toBe(false)
    expect(form.submitted()).toBe(false)
    expect(form.value('name')).toBe('second')
    expect(await form.submit()).toBe(true)
    form.dispose()
  })

  it('prevents callbacks for discarded values and ignores errors after disposal', async () => {
    let reject!: (error: Error) => void
    let ready!: () => void
    const pending = new Promise<void>((_, fail) => { reject = fail })
    const started = new Promise<void>(resolve => { ready = resolve })
    const submit = vi.fn<(event: { signal: AbortSignal }) => Promise<void>>(() => { ready(); return pending })
    const form = createForm({ defaultValues: { text: '' }, onSubmit: submit })
    const discarded = form.submit()
    form.setValue('text', 'second')
    expect(await discarded).toBe(false)
    expect(submit).not.toHaveBeenCalled()
    const current = form.submit()
    await started
    form.dispose()
    expect(submit.mock.calls[0][0].signal.aborted).toBe(true)
    reject(new Error('Too late'))
    expect(await current).toBe(false)
    expect(form.submitting()).toBe(false)
    expect(form.failure()).toBeUndefined()
  })

  it('allows a retry while an aborted callback ignores cancellation', async () => {
    let start!: () => void
    let reject!: (error: Error) => void
    const started = new Promise<void>(resolve => { start = resolve })
    const stalled = new Promise<void>((_, fail) => { reject = fail })
    const onSubmit = vi.fn<(event: { value: { name: string }; signal: AbortSignal }) => Promise<void>>()
      .mockImplementationOnce(() => { start(); return stalled })
      .mockResolvedValue(undefined)
    const form = createForm({ defaultValues: { name: 'first' }, onSubmit })
    const first = form.submit()
    await started
    form.setValue('name', 'edited')
    expect(onSubmit.mock.calls[0][0].signal.aborted).toBe(true)
    expect(form.submitting()).toBe(false)
    expect(await form.submit()).toBe(true)
    expect(onSubmit.mock.calls[1][0].value.name).toBe('edited')
    expect(await first).toBe(false)
    reject(new Error('Too late'))
    await Promise.resolve()
    expect(form.submitted()).toBe(true)
    expect(form.failure()).toBeUndefined()
    form.dispose()
  })

  it('submits only the latest valid values on same-turn edits', async () => {
    const onSubmit = vi.fn()
    const form = createForm({
      defaultValues: { name: 'initial' },
      schema: z.object({ name: z.string().min(1, 'Required') }),
      onSubmit,
    })
    const discarded = form.submit()
    form.setValue('name', '')
    expect(form.error('name')).toBe('Required')
    const invalid = form.submit()
    form.setValue('name', 'latest')
    expect(await form.submit()).toBe(true)
    expect(await discarded).toBe(false)
    expect(await invalid).toBe(false)
    expect(onSubmit).toHaveBeenCalledOnce()
    expect(onSubmit.mock.calls[0][0].value).toEqual({ name: 'latest' })
    form.dispose()
  })

  it('recovers from submission rejection and never reports success after subsequent edits', async () => {
    const error = new Error('Temporary failure')
    const onSubmit = vi.fn().mockRejectedValueOnce(error).mockResolvedValue(undefined)
    const form = createForm({ defaultValues: { name: 'draft' }, onSubmit })
    expect(await form.submit()).toBe(false)
    expect(form.failure()).toBe(error)
    expect(form.submitting()).toBe(false)
    form.setValue('name', 'retry')
    expect(form.failure()).toBeUndefined()
    expect(await form.submit()).toBe(true)
    expect(form.submitted()).toBe(true)
    form.dispose()
  })
})
