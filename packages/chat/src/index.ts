import { AbstractChat, type ChatInit, type ChatState, type ChatStatus, type UIMessage } from 'ai/ui'
import { onDestroy, onMount, untrack } from 'fict'
import { createSignal } from 'fict/advanced'

export type { ChatInit, ChatStatus, ChatTransport, UIMessage } from 'ai/ui'

function createState<M extends UIMessage>(initial: M[]): ChatState<M> {
  const status = createSignal<ChatStatus>('ready')
  const messages = createSignal<M[]>(initial.slice())
  const error = createSignal<Error | undefined>(undefined)
  const queued = createSignal<M[]>([])
  return {
    get status() { return status() },
    set status(value) { status(value) },
    get error() { return error() },
    set error(value) { error(value) },
    get messages() { return messages() },
    set messages(next) { messages(next.slice()) },
    get experimental_queuedMessages() { return queued() },
    set experimental_queuedMessages(next) { queued(next ?? []) },
    pushMessage(message) {
      messages([...messages(), structuredClone(message)])
    },
    popMessage() { messages(messages().slice(0, -1)) },
    replaceMessage(index, message) {
      // The SDK mutates the current response in place while it receives parts.
      // Snapshot just the changing row so previous renders stay consistent.
      const next = messages().slice()
      next[index] = structuredClone(message)
      messages(next)
    },
    snapshot: value => structuredClone(value),
  }
}

/** An independently owned chat. Call dispose() when its transport is no longer needed. */
export class Chat<M extends UIMessage = UIMessage> extends AbstractChat<M> {
  constructor({ messages = [], ...options }: ChatInit<M> = {}) {
    super({ ...options, state: createState(messages) })
  }

  setMessages = (next: M[] | ((current: M[]) => M[])) => {
    this.messages = typeof next === 'function' ? next(this.messages) : next
  }
}

export type UseChatOptions<M extends UIMessage = UIMessage> =
  (ChatInit<M> | { chat: Chat<M> }) & { resume?: boolean }

/**
 * Call inside a Fict component. Owned transports close on disposal.
 * Passing a shared Chat keeps the stream alive across view changes.
 */
export function useChat<M extends UIMessage = UIMessage>(options: UseChatOptions<M> = {}) {
  const chat = untrack(() => 'chat' in options ? options.chat : new Chat<M>(options))
  if (!('chat' in options)) onDestroy(() => { void chat.dispose() })
  if (options.resume) onMount(() => { void chat.resumeStream() })

  return {
    chat,
    id: () => chat.id,
    messages: () => chat.messages,
    lastMessage: () => chat.lastMessage,
    status: () => chat.status,
    error: () => chat.error,
    experimental_queuedMessages: () => chat.experimental_queuedMessages,
    setMessages: chat.setMessages,
    sendMessage: chat.sendMessage,
    regenerate: chat.regenerate,
    resumeStream: chat.resumeStream,
    stop: chat.stop,
    clearError: chat.clearError,
    addToolOutput: chat.addToolOutput,
    addToolApprovalResponse: chat.addToolApprovalResponse,
  }
}

export function getMessageText(message: Pick<UIMessage, 'parts'>) {
  return message.parts.map(part => part.type === 'text' ? part.text : '').join('')
}
