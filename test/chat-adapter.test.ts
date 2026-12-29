import { createChat } from '@shadcn/helpers/ai-sdk'
import type { ChatTransport, UIMessage } from 'ai/ui'
import { createEffect, createRoot } from 'fict'
import { describe, expect, it, vi } from 'vitest'
import { Chat, getMessageText, useChat } from '../packages/chat/src'

describe('AI SDK Fict adapter', () => {
  it('streams immutable parts and exposes callbacks using the public shadcn transport', async () => {
    const script = createChat().user('Hello').assistant(({ writer }) => {
      writer.reasoning('Check the label.')
      writer.text('Hello there!')
    })
    const history: UIMessage[] = []
    const onFinish = vi.fn()
    const root = createRoot(() => {
      const chat = useChat({ id: 'first', transport: script.transport({ delayMs: 1 }), onFinish })
      createEffect(() => {
        const row = chat.lastMessage()
        if (row?.role === 'assistant') history.push(row)
      })
      return chat
    })
    const chat = root.value
    try {
      expect(chat.id()).toBe('first')
      await chat.sendMessage({ text: 'Hello' })
      expect(chat.error()).toBeUndefined()
      expect(chat.status()).toBe('ready')
      expect(chat.messages().map(getMessageText)).toEqual(['Hello', 'Hello there!'])
      expect(onFinish).toHaveBeenCalledOnce()
      expect(history.length).toBeGreaterThan(1)
      expect(getMessageText(history[0])).not.toBe('Hello there!')
      expect(history.at(-1)?.parts.some(part => part.type === 'reasoning')).toBe(true)
      chat.setMessages(previous => previous.slice(0, 1))
      expect(chat.messages()).toHaveLength(1)
      chat.setMessages([])
      expect(chat.lastMessage()).toBeUndefined()
    } finally {
      root.dispose()
    }
  })

  it('recovers after a transport failure and regenerates messages', async () => {
    const script = createChat().user('Retry').assistant('Recovered')
    const transport = script.transport({ delayMs: 0 })
    vi.spyOn(transport, 'sendMessages').mockRejectedValueOnce(new Error('Offline'))
    const chat = new Chat({ transport })
    await chat.sendMessage({ text: 'Retry' })
    expect(chat.status).toBe('error')
    expect(chat.error?.message).toBe('Offline')
    chat.clearError()
    expect(chat.error).toBeUndefined()
    await chat.regenerate()
    expect(chat.status).toBe('ready')
    expect(chat.messages.map(getMessageText)).toEqual(['Retry', 'Recovered'])
    await chat.dispose()
  })

  it('aborts pending work on owner cleanup and never closes a borrowed chat', async () => {
    const close = vi.fn()
    const started = vi.fn()
    const transport: ChatTransport<UIMessage> = {
      sendMessages: ({ abortSignal }) => new Promise((_, reject) => {
        abortSignal?.addEventListener('abort', () => reject(abortSignal.reason))
        started(abortSignal)
      }),
      reconnectToStream: async () => null,
      close,
    }
    const owner = createRoot(() => useChat({ transport }))
    const view = createRoot(() => useChat({ chat: owner.value.chat }))
    const task = view.value.sendMessage({ text: 'Wait' })
    await vi.waitFor(() => expect(started).toHaveBeenCalledOnce())
    view.dispose()
    expect(close).not.toHaveBeenCalled()
    expect(started.mock.calls[0][0].aborted).toBe(false)
    owner.dispose()
    await task
    expect(started.mock.calls[0][0].aborted).toBe(true)
    await vi.waitFor(() => expect(close).toHaveBeenCalledOnce())
  })
})
