import { createChat } from '@shadcn/helpers/tanstack-ai'
import { createEffect, createRoot } from 'fict'
import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { getMessageText, useTanStackChat, type UIMessage } from '../packages/tanstack-ai/src'

describe('TanStack AI Fict bindings', () => {
  it('streams local shadcn conversations and updates observers without swallowing callbacks', async () => {
    const script = createChat().user('Launch').assistant('The preview build is ready.')
    const onFinish = vi.fn()
    const onMessagesChange = vi.fn()
    const observed: string[] = []
    const owner = createRoot(() => {
      const chat = useTanStackChat({ connection: script.transport({ delayMs: 2 }), onFinish, onMessagesChange })
      createEffect(() => {
        const last = chat.messages().at(-1)
        if (last?.role === 'assistant') observed.push(getMessageText(last))
      })
      return chat
    })
    try {
      const chat = owner.value
      await chat.sendMessage('Launch')
      expect(chat.error()).toBeUndefined()
      expect(chat.status()).toBe('ready')
      expect(chat.isLoading()).toBe(false)
      expect(chat.messages().map(getMessageText)).toEqual(['Launch', 'The preview build is ready.'])
      expect(onFinish).toHaveBeenCalledOnce()
      expect(onMessagesChange.mock.calls.length).toBeGreaterThan(1)
      expect(observed.length).toBeGreaterThan(1)
      expect(observed.at(-1)).toBe('The preview build is ready.')
      chat.clear()
      expect(chat.messages()).toEqual([])
      chat.setMessages(script.get(1))
      expect(chat.messages().map(getMessageText)).toEqual(['Launch'])
    } finally {
      owner.dispose()
    }
  })

  it('clears the current structured response when a new turn starts', () => {
    const reply: UIMessage = {
      id: 'result', role: 'assistant',
      parts: [{ type: 'structured-output', status: 'complete', raw: '{"n":1}', data: { n: 1 } }],
    }
    const script = createChat().user('Count')
    const owner = createRoot(() => useTanStackChat({
      connection: script.transport(), initialMessages: [reply], outputSchema: z.object({ n: z.number() }),
    }))
    try {
      const chat = owner.value
      expect(chat.final()).toBeNull()
      const question = script.get(1)[0]
      const partial: UIMessage = {
        id: 'partial', role: 'assistant',
        parts: [{ type: 'structured-output', status: 'streaming', raw: '{"n":1', partial: { n: 1 } }],
      }
      chat.setMessages([question, partial])
      expect(chat.partial().n).toBe(1)
      expect(chat.final()).toBeNull()
      chat.setMessages([question, reply])
      expect(chat.final()?.n).toBe(1)
      chat.setMessages([question, reply, { ...question, id: 'next' }])
      expect(chat.final()).toBeNull()
      expect(chat.partial()).toEqual({})
    } finally {
      owner.dispose()
    }
  })

  it('reports transport failure and retries through the same client', async () => {
    const script = createChat().user('Retry').assistant('Recovered')
    const connection = script.transport({ delayMs: 0 })
    const onError = vi.fn()
    vi.spyOn(connection, 'connect').mockImplementationOnce(async function* () {
      yield* []
      throw new Error('Offline')
    })
    const owner = createRoot(() => useTanStackChat({ connection, onError }))
    const chat = owner.value
    try {
      await chat.sendMessage('Retry')
      expect(chat.status()).toBe('error')
      expect(chat.error()?.message).toContain('Offline')
      expect(onError).toHaveBeenCalled()
      await chat.reload()
      expect(chat.status()).toBe('ready')
      expect(chat.error()).toBeUndefined()
      expect(chat.messages().map(getMessageText)).toEqual(['Retry', 'Recovered'])
    } finally {
      owner.dispose()
    }
  })

  it('aborts a pending connection on unmount and suppresses late callbacks', async () => {
    let signal: AbortSignal | undefined
    const onFinish = vi.fn()
    const onStatusChange = vi.fn()
    const root = createRoot(() => useTanStackChat({
      connection: {
        async *connect(_messages, _data, abort) {
          signal = abort
          await new Promise(resolve => abort?.addEventListener('abort', resolve, { once: true }))
          yield* []
        },
      },
      onFinish,
      onStatusChange,
    }))
    const request = root.value.sendMessage('Hello')
    await vi.waitFor(() => expect(signal).toBeDefined())
    onStatusChange.mockClear()
    root.dispose()
    expect(signal?.aborted).toBe(true)
    await request
    expect(onFinish).not.toHaveBeenCalled()
    expect(onStatusChange).not.toHaveBeenCalled()
  })
})
