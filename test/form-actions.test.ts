import { createRoot } from 'fict'
import { describe, expect, it, vi } from 'vitest'
import { createFormAction, useFormAction } from '../packages/form/src/action'

describe('FormData actions', () => {
  it('passes the previous state and repeated fields to a new submission', async () => {
    const form = createFormAction((previous, data) => [...previous, ...data.getAll('color')], [] as FormDataEntryValue[])
    const data = new FormData()
    data.append('color', 'blue')
    data.append('color', 'green')
    await form.dispatch(data)
    expect(form.state()).toEqual(['blue', 'green'])
    await form.dispatch(data)
    expect(form.state()).toHaveLength(4)
    form.reset()
    expect(form.state()).toEqual([])
    form.dispose()
  })

  it('coalesces duplicate work and leaves newer results intact after reset', async () => {
    let resolve!: (next: number) => void
    const delayed = new Promise<number>(done => { resolve = done })
    const action = vi.fn((_: number, data: FormData, signal: AbortSignal) => {
      expect(signal.aborted).toBe(false)
      return data.has('old') ? delayed : 2
    })
    const form = createFormAction(action, 0)
    const data = new FormData()
    data.set('old', 'yes')
    const first = form.dispatch(data)
    expect(form.pending()).toBe(true)
    await form.dispatch(data)
    expect(action).toHaveBeenCalledOnce()
    form.reset()
    expect(action.mock.calls[0][2].aborted).toBe(true)
    data.delete('old')
    await form.dispatch(data)
    resolve(1)
    await first
    expect(form.state()).toBe(2)
    expect(form.pending()).toBe(false)
    form.dispose()
  })

  it.each(['reset', 'dispose'] as const)('settles dispatch on %s even if the action keeps running', async method => {
    let fail!: (error: Error) => void
    const delayed = new Promise<number>((_, reject) => { fail = reject })
    const form = createFormAction<number>(() => delayed, 0)
    const first = form.dispatch(new FormData())
    form[method]()
    expect(form.pending()).toBe(false)
    await first
    fail(new Error('Late response'))
    await Promise.resolve()
    expect(form.error()).toBeUndefined()
    expect(form.state()).toBe(0)
    form.dispose()
  })

  it('publishes reset state before an abort listener can retry', async () => {
    const data = new FormData()
    let retry!: Promise<void>
    const action = vi.fn<(previous: number, data: FormData, signal: AbortSignal) => number | Promise<number>>()
      .mockReturnValueOnce(7)
      .mockImplementationOnce((_, __, signal) => {
        signal.addEventListener('abort', () => { retry = form.dispatch(data) })
        return 9
      })
      .mockImplementationOnce(previous => previous + 1)
    const form = createFormAction(action, 0)
    await form.dispatch(data)
    const old = form.dispatch(data)
    form.reset()
    expect(form.pending()).toBe(true)
    await Promise.all([old, retry])
    expect(form.state()).toBe(1)
    expect(form.pending()).toBe(false)
    form.dispose()
  })

  it('reports action errors and discards results on owner disposal', async () => {
    const error = new Error('Retry')
    const action = vi.fn().mockRejectedValueOnce(error).mockResolvedValue(2)
    const owner = createRoot(() => useFormAction<number>(action, 0))
    const form = owner.value
    await form.dispatch(new FormData())
    expect(form.error()).toBe(error)
    const pending = form.dispatch(new FormData())
    expect(form.error()).toBeUndefined()
    owner.dispose()
    await pending
    expect(action.mock.calls[1][2].aborted).toBe(true)
    expect(form.state()).toBe(0)
  })
})
