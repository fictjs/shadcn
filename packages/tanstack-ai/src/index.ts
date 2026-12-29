import type { InferSchemaType, ModelMessage, SchemaInput } from '@tanstack/ai/client'
import {
  ChatClient,
  type AnyClientTool,
  type ChatClientOptions,
  type ChatClientState,
  type ConnectionStatus,
  type InferredClientContext,
  type StructuredOutputPart,
  type UIMessage,
} from './tanstack-client.js'
import { createEffect, createMemo, onDestroy, onMount, untrack } from 'fict'
import { createSignal } from 'fict/advanced'

export type { ChatClientOptions, ChatClientState, ConnectionStatus, UIMessage } from './tanstack-client.js'

type Tools = readonly AnyClientTool[]

type Data<S> = S extends SchemaInput ? InferSchemaType<S> : unknown

export type UseTanStackChatOptions<
  T extends Tools = Tools, S extends SchemaInput | undefined = undefined, Context = InferredClientContext<T>,
> = ChatClientOptions<T, Context> & { live?: boolean; outputSchema?: S }

export function getMessageText(message: Pick<UIMessage, 'parts'>) {
  return message.parts.map(part => part.type === 'text' ? part.content : '').join('')
}

// A previous turn's structured result must not show up while we wait for the
// new reply. Initial history containing only an assistant isn't a current turn.
function currentOutput<T extends Tools>(messages: UIMessage<T>[]) {
  let result: StructuredOutputPart | undefined
  for (let i = messages.length - 1; i >= 0; i--) {
    const message = messages[i]
    if (message.role === 'user') return result
    if (message.role === 'assistant' && !result) {
      result = message.parts.find((part): part is StructuredOutputPart => part.type === 'structured-output')
    }
  }
  return undefined
}

/** A Fict-owned TanStack AI client. Read state through the returned accessors. */
export function useTanStackChat<
  T extends Tools = Tools, S extends SchemaInput | undefined = undefined, Context = InferredClientContext<T>,
>(
  options: UseTanStackChatOptions<T, S, Context>,
) {
  const messages = createSignal<UIMessage<T>[]>([])
  const status = createSignal<ChatClientState>('ready')
  const loading = createSignal(false)
  const error = createSignal<Error | undefined>(undefined)
  const subscribed = createSignal(false)
  const connection = createSignal<ConnectionStatus>('disconnected')
  const generating = createSignal(false)
  let alive = true
  const client = untrack(() => new ChatClient<T, Context>({
    ...options,
    onMessagesChange(next) {
      if (!alive) return
      messages(next.slice())
      options.onMessagesChange?.(next)
    },
    onStatusChange(next) {
      if (!alive) return
      status(next)
      options.onStatusChange?.(next)
    },
    onLoadingChange(next) {
      if (!alive) return
      loading(next)
      options.onLoadingChange?.(next)
    },
    onErrorChange(next) {
      if (!alive) return
      error(next)
      options.onErrorChange?.(next)
    },
    onSubscriptionChange(next) {
      if (!alive) return
      subscribed(next)
      options.onSubscriptionChange?.(next)
    },
    onConnectionStatusChange(next) {
      if (!alive) return
      connection(next)
      options.onConnectionStatusChange?.(next)
    },
    onSessionGeneratingChange(next) {
      if (!alive) return
      generating(next)
      options.onSessionGeneratingChange?.(next)
    },
    onChunk(chunk) { if (alive) options.onChunk?.(chunk) },
    onFinish(message) { if (alive) options.onFinish?.(message) },
    onError(cause) { if (alive) options.onError?.(cause) },
    onResponse(response) { if (alive) return options.onResponse?.(response) },
    onCustomEvent(name, data, context) { if (alive) options.onCustomEvent?.(name, data, context) },
  }))
  messages(client.getMessages().slice())
  // As with the transport, the schema describes the incoming typed payload.
  const output = createMemo(() => currentOutput(messages()) as StructuredOutputPart<Data<S>> | undefined)
  createEffect(() => {
    const { body, tools, forwardedProps, context } = options
    untrack(() => client.updateOptions({ body, tools, forwardedProps, context }))
  })
  const mounted = createSignal(false)
  onMount(() => {
    if (typeof window === 'undefined') return
    client.mountDevtools()
    mounted(true)
  })
  createEffect(() => {
    if (!mounted()) return
    if (options.live) client.subscribe()
    else if (client.getIsSubscribed()) client.unsubscribe()
  })
  onDestroy(() => {
    alive = false
    client.stop()
    client.dispose()
  })

  return {
    client,
    messages: () => messages(),
    status: () => status(),
    isLoading: () => loading(),
    isSubscribed: () => subscribed(),
    sessionGenerating: () => generating(),
    connectionStatus: () => connection(),
    error: () => error(),
    partial: () => (output()?.partial ?? output()?.data ?? {}) as NonNullable<StructuredOutputPart<Data<S>>['partial']>,
    final: (): Data<S> | null => output()?.status === 'complete' ? output()?.data ?? null : null,
    sendMessage: client.sendMessage.bind(client),
    append: (message: UIMessage | ModelMessage) => client.append(message),
    reload: client.reload.bind(client),
    stop: client.stop.bind(client),
    clear: client.clear.bind(client),
    setMessages: client.setMessagesManually.bind(client),
    addToolResult: client.addToolResult.bind(client),
    addToolApprovalResponse: client.addToolApprovalResponse.bind(client),
  }
}
