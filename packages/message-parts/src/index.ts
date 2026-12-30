/*!
 * Adapted from shadcn/ui apps/v4/components/message-parts.tsx
 * MIT License
 *
 * Copyright (c) 2023 shadcn
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
import { Fragment, type FictNode } from 'fict'
import { reactive } from 'fict/advanced'
import { jsx } from 'fict/jsx-runtime'

type MessagePartKind =
  | 'text'
  | 'reasoning'
  | 'tool'
  | 'file'
  | 'source'
  | 'data'
  | 'custom'
  | 'step-start'
  | 'reasoning-file'
  | (string & Record<never, never>)

type MessagePartOf<TMessage> = TMessage extends {
  parts: ReadonlyArray<infer TPart>
}
  ? TPart
  : unknown

type MessagePartItem<TPart = unknown, TMessage = unknown> = {
  key: string
  part: TPart
  message: TMessage
  index: number
  kind: MessagePartKind
  name?: string
  toolCallId?: string
}

type MessageToolPartGroup<TPart = unknown, TMessage = unknown> = {
  key: string
  name?: string
  toolCallId?: string
  items: Array<MessagePartItem<TPart, TMessage>>
  call?: MessagePartItem<TPart, TMessage>
  result?: MessagePartItem<TPart, TMessage>
}

type MessagePartsResult<TPart = unknown, TMessage = unknown> = {
  role?: string
  all: Array<MessagePartItem<TPart, TMessage>>
  protocol: Array<MessagePartItem<TPart, TMessage>>
  byKind: Record<string, Array<MessagePartItem<TPart, TMessage>>>
  tools: Array<MessageToolPartGroup<TPart, TMessage>>
  toolParts: Array<MessagePartItem<TPart, TMessage>>
  text: Array<MessagePartItem<TPart, TMessage>>
  texts: Array<MessagePartItem<TPart, TMessage>>
  reasoning: Array<MessagePartItem<TPart, TMessage>>
  files: Array<MessagePartItem<TPart, TMessage>>
  sources: Array<MessagePartItem<TPart, TMessage>>
  data: Array<MessagePartItem<TPart, TMessage>>
  custom: Array<MessagePartItem<TPart, TMessage>>
  steps: Array<MessagePartItem<TPart, TMessage>>
  reasoningFiles: Array<MessagePartItem<TPart, TMessage>>
  get: (kind: MessagePartKind) => Array<MessagePartItem<TPart, TMessage>>
}

type MessagePartsAdapter<TMessage, TPart> = {
  getParts?: (message: TMessage) => ReadonlyArray<TPart>
  getRole?: (message: TMessage) => string | undefined
  getPartKey?: (part: TPart, index: number, message: TMessage) => string
  getPartKind?: (part: TPart, index: number, message: TMessage) => MessagePartKind
  getPartName?: (part: TPart, index: number, message: TMessage) => string | undefined
  getToolCallId?: (part: TPart, index: number, message: TMessage) => string | undefined
  isToolCall?: (part: TPart, index: number, message: TMessage) => boolean
  isToolResult?: (part: TPart, index: number, message: TMessage) => boolean
}

type CreateMessagePartsOptions<TMessage, TPart> = {
  adapter?: MessagePartsAdapter<TMessage, TPart>
  order?:
    | 'role'
    | 'protocol'
    | MessagePartKind[]
    | ((
        items: Array<MessagePartItem<TPart, TMessage>>,
        message: TMessage,
      ) => Array<MessagePartItem<TPart, TMessage>>)
  classifyPart?: (
    part: TPart,
    context: {
      message: TMessage
      index: number
      kind: MessagePartKind
      name?: string
      toolCallId?: string
    },
  ) =>
    | {
        kind?: MessagePartKind
        name?: string
        toolCallId?: string
      }
    | undefined
  getKey?: (part: TPart, index: number, message: TMessage) => string
}

type MessagePartRenderProps<TPart = unknown, TMessage = unknown> = {
  item: MessagePartItem<TPart, TMessage>
  part: TPart
  message: TMessage
  index: number
  kind: MessagePartKind
  name?: string
  toolCallId?: string
}

type MessagePartComponent<TPart = unknown, TMessage = unknown> = (
  props: MessagePartRenderProps<TPart, TMessage>,
) => FictNode

type MessagePartComponents<TPart = unknown, TMessage = unknown> = {
  text?: MessagePartComponent<TPart, TMessage>
  reasoning?: MessagePartComponent<TPart, TMessage>
  tool?: MessagePartComponent<TPart, TMessage>
  file?: MessagePartComponent<TPart, TMessage>
  source?: MessagePartComponent<TPart, TMessage>
  data?: MessagePartComponent<TPart, TMessage>
  custom?: MessagePartComponent<TPart, TMessage>
  stepStart?: MessagePartComponent<TPart, TMessage>
  reasoningFile?: MessagePartComponent<TPart, TMessage>
  fallback?: MessagePartComponent<TPart, TMessage>
  types?: Record<string, MessagePartComponent<TPart, TMessage>>
  tools?: Record<string, MessagePartComponent<TPart, TMessage>>
  dataTypes?: Record<string, MessagePartComponent<TPart, TMessage>>
}

type MessagePartProps<TPart = unknown, TMessage = unknown> = {
  item: MessagePartItem<TPart, TMessage>
  components: MessagePartComponents<TPart, TMessage>
}

type MessagePartsProps<TPart = unknown, TMessage = unknown> = {
  parts: MessagePartsResult<TPart, TMessage> | Array<MessagePartItem<TPart, TMessage>>
  components: MessagePartComponents<TPart, TMessage>
  renderPart?: (props: { item: MessagePartItem<TPart, TMessage>; children: FictNode }) => FictNode
}

const ASSISTANT_PART_ORDER: MessagePartKind[] = [
  'reasoning',
  'tool',
  'reasoning-file',
  'file',
  'text',
  'source',
  'data',
  'custom',
  'step-start',
]

const USER_PART_ORDER: MessagePartKind[] = ['file', 'text', 'data', 'source', 'custom']

const DEFAULT_PART_ORDER: MessagePartKind[] = ['text', 'data', 'custom']

function createMessageParts<TMessage, TPart = MessagePartOf<TMessage>>(
  message: TMessage,
  options: CreateMessagePartsOptions<TMessage, TPart> = {},
): MessagePartsResult<TPart, TMessage> {
  const adapter = options.adapter ?? {}
  const role = adapter.getRole?.(message) ?? getStructuralRole(message)
  const messageParts = adapter.getParts?.(message) ?? (getStructuralParts(message) as ReadonlyArray<TPart>)

  // A transport can reuse the same source or tool ID in one turn.
  // Preserve the first key, then disambiguate subsequent sibling keys.
  const used = new Set<string>()
  const counts = new Map<string, number>()
  function uniqueKey(base: string) {
    let candidate = base
    let count = counts.get(base) ?? 0
    while (used.has(candidate)) candidate = `${base}:${++count}`
    counts.set(base, count)
    used.add(candidate)
    return candidate
  }

  const protocol = messageParts.map((part, index) => {
    const kind = adapter.getPartKind?.(part, index, message) ?? getStructuralPartKind(part)
    const name = adapter.getPartName?.(part, index, message) ?? getStructuralPartName(part)
    const toolCallId = adapter.getToolCallId?.(part, index, message) ?? getStructuralToolCallId(part)
    const classification = options.classifyPart?.(part, {
      message,
      index,
      kind,
      name,
      toolCallId,
    })

    return {
      key: uniqueKey(
        options.getKey?.(part, index, message) ??
          adapter.getPartKey?.(part, index, message) ??
          getStructuralPartKey(part, index),
      ),
      part,
      message,
      index,
      kind: classification?.kind ?? kind,
      name: classification?.name ?? name,
      toolCallId: classification?.toolCallId ?? toolCallId,
    } satisfies MessagePartItem<TPart, TMessage>
  })

  const all = orderMessagePartItems(protocol, options.order ?? 'role', role, message)
  const byKind = groupMessagePartItems(all)

  function get(kind: MessagePartKind) {
    return byKind[kind] ?? []
  }

  return {
    role,
    all,
    protocol,
    byKind,
    tools: groupToolPartItems(all, adapter, message),
    toolParts: get('tool'),
    text: get('text'),
    texts: get('text'),
    reasoning: get('reasoning'),
    files: get('file'),
    sources: get('source'),
    data: get('data'),
    custom: get('custom'),
    steps: get('step-start'),
    reasoningFiles: get('reasoning-file'),
    get,
  }
}

function MessageParts<TPart, TMessage>(props: MessagePartsProps<TPart, TMessage>): FictNode {
  return jsx<{ children: () => FictNode }>(Fragment, {
    children: reactive(() => {
      const items = Array.isArray(props.parts) ? props.parts : props.parts.all
      return items.map(item => {
        const children = jsx(MessagePart<TPart, TMessage>, { item, components: props.components }, item.key)
        return props.renderPart
          ? jsx(Fragment, { children: props.renderPart({ item, children }) }, item.key)
          : children
      })
    }),
  })
}

function MessagePart<TPart, TMessage>(props: MessagePartProps<TPart, TMessage>): FictNode {
  return jsx<{ children: () => FictNode }>(Fragment, {
    children: reactive(() => {
      const item = props.item
      const Component = getMessagePartComponent(item, props.components)
      if (!Component) return null
      const { part, message, index, kind, name, toolCallId } = item
      return jsx(Component, { item, part, message, index, kind, name, toolCallId })
    }),
  })
}

// Remote tool, data and protocol names are data, never inherited methods.
function own<T>(map: Record<string, T> | undefined, key: string | undefined) {
  return map && key && Object.hasOwn(map, key) ? map[key] : undefined
}

function getMessagePartComponent<TPart, TMessage>(
  item: MessagePartItem<TPart, TMessage>,
  components: MessagePartComponents<TPart, TMessage>,
) {
  const exact = own(components.types, getStructuralPartType(item.part))
  if (exact) return exact
  const fallback = components.fallback
  switch (item.kind) {
    case 'tool':
      return own(components.tools, item.name) ?? components.tool ?? fallback
    case 'data':
      return own(components.dataTypes, item.name) ?? components.data ?? fallback
    case 'text':
      return components.text ?? fallback
    case 'reasoning':
      return components.reasoning ?? fallback
    case 'file':
      return components.file ?? fallback
    case 'reasoning-file':
      return components.reasoningFile ?? components.file ?? fallback
    case 'source':
      return components.source ?? fallback
    case 'step-start':
      return components.stepStart ?? fallback
    case 'custom':
      return components.custom ?? fallback
    default:
      return fallback
  }
}

function orderMessagePartItems<TPart, TMessage>(
  items: Array<MessagePartItem<TPart, TMessage>>,
  order: NonNullable<CreateMessagePartsOptions<TMessage, TPart>['order']>,
  role: string | undefined,
  message: TMessage,
) {
  if (order === 'protocol') {
    return items
  }

  if (typeof order === 'function') {
    return order([...items], message)
  }

  const orderedKinds = Array.isArray(order)
    ? order
    : role === 'user'
      ? USER_PART_ORDER
      : role === 'assistant'
        ? ASSISTANT_PART_ORDER
        : DEFAULT_PART_ORDER
  const orderWeight = new Map(orderedKinds.map((kind, index) => [kind, index]))

  return [...items].sort((a, b) => {
    const aWeight = orderWeight.get(a.kind) ?? Number.MAX_SAFE_INTEGER
    const bWeight = orderWeight.get(b.kind) ?? Number.MAX_SAFE_INTEGER

    return aWeight === bWeight ? a.index - b.index : aWeight - bWeight
  })
}

function groupMessagePartItems<TPart, TMessage>(items: Array<MessagePartItem<TPart, TMessage>>) {
  return items.reduce<Record<string, Array<MessagePartItem<TPart, TMessage>>>>(
    (groups, item) => {
      groups[item.kind] ??= []
      groups[item.kind].push(item)

      return groups
    },
    Object.create(null) as Record<string, Array<MessagePartItem<TPart, TMessage>>>,
  )
}

function groupToolPartItems<TPart, TMessage>(
  items: Array<MessagePartItem<TPart, TMessage>>,
  adapter: MessagePartsAdapter<TMessage, TPart>,
  message: TMessage,
) {
  const groups: MessageToolPartGroup<TPart, TMessage>[] = []
  const groupsByKey = new Map<string, MessageToolPartGroup<TPart, TMessage>>()

  for (const item of items) {
    if (item.kind !== 'tool') {
      continue
    }

    const groupKey = item.toolCallId ?? item.name ?? item.key
    let group = groupsByKey.get(groupKey)

    if (!group) {
      group = {
        key: groupKey,
        name: item.name,
        toolCallId: item.toolCallId,
        items: [],
      }
      groupsByKey.set(groupKey, group)
      groups.push(group)
    }

    group.items.push(item)

    if (adapter.isToolResult?.(item.part, item.index, message)) {
      group.result = item
    } else if (adapter.isToolCall?.(item.part, item.index, message)) {
      group.call = item
    } else if (isStructuralToolResult(item.part)) {
      group.result = item
    } else if (!group.call) {
      group.call = item
    }
  }

  return groups
}

function getStructuralParts(message: unknown) {
  if (isRecord(message) && Array.isArray(message.parts)) {
    return message.parts
  }

  return []
}

function getStructuralRole(message: unknown) {
  if (isRecord(message) && typeof message.role === 'string') {
    return message.role
  }

  return undefined
}

function getStructuralPartKey(part: unknown, index: number) {
  const type = getStructuralPartType(part) ?? 'part'
  const toolCallId = getStructuralToolCallId(part)

  if (toolCallId) {
    return `${type}:${toolCallId}`
  }

  if (isRecord(part)) {
    if (typeof part.sourceId === 'string') {
      return `${type}:${part.sourceId}`
    }

    if (typeof part.id === 'string') {
      return `${type}:${part.id}`
    }

    if (typeof part.url === 'string') {
      return `${type}:${part.url}:${index}`
    }
  }

  return `${type}:${index}`
}

function getStructuralPartKind(part: unknown): MessagePartKind {
  const type = getStructuralPartType(part)

  if (!type) {
    return 'custom'
  }

  if (type === 'text') {
    return 'text'
  }

  if (type === 'reasoning' || type === 'thinking') {
    return 'reasoning'
  }

  if (type === 'file' || type === 'image' || type === 'audio' || type === 'video') {
    return 'file'
  }

  if (type === 'reasoning-file') {
    return 'reasoning-file'
  }

  if (
    type === 'source' ||
    type === 'source-url' ||
    type === 'source-document' ||
    type === 'citation' ||
    type === 'search-result'
  ) {
    return 'source'
  }

  if (
    type === 'dynamic-tool' ||
    type === 'tool-call' ||
    type === 'tool-result' ||
    type === 'tool_call' ||
    type === 'tool_result' ||
    type.startsWith('tool-')
  ) {
    return 'tool'
  }

  if (type.startsWith('data-')) {
    return 'data'
  }

  if (type === 'step-start' || type === 'step_start') {
    return 'step-start'
  }

  if (type === 'custom') {
    return 'custom'
  }

  return 'custom'
}

function getStructuralPartName(part: unknown) {
  const type = getStructuralPartType(part)

  if (!type) {
    return undefined
  }

  if (isRecord(part)) {
    if (typeof part.toolName === 'string') {
      return part.toolName
    }

    if (typeof part.name === 'string') {
      return part.name
    }

    if (typeof part.kind === 'string') {
      return part.kind
    }
  }

  if (type.startsWith('tool-')) {
    return type.slice('tool-'.length)
  }

  if (type.startsWith('data-')) {
    return type.slice('data-'.length)
  }

  if (type === 'source-url') {
    return 'url'
  }

  if (type === 'source-document') {
    return 'document'
  }

  return undefined
}

function getStructuralToolCallId(part: unknown) {
  if (!isRecord(part)) {
    return undefined
  }

  if (typeof part.toolCallId === 'string') {
    return part.toolCallId
  }

  if (typeof part.callId === 'string') {
    return part.callId
  }

  return undefined
}

function isStructuralToolResult(part: unknown) {
  const type = getStructuralPartType(part)

  return type === 'tool-result' || type === 'tool_result' || (isRecord(part) && 'output' in part)
}

function getStructuralPartType(part: unknown) {
  if (isRecord(part) && typeof part.type === 'string') {
    return part.type
  }

  return undefined
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export {
  MessagePart,
  MessageParts,
  createMessageParts,
  getMessagePartComponent,
  type CreateMessagePartsOptions,
  type MessagePartComponent,
  type MessagePartComponents,
  type MessagePartItem,
  type MessagePartOf,
  type MessagePartKind,
  type MessagePartProps,
  type MessagePartRenderProps,
  type MessagePartsAdapter,
  type MessagePartsProps,
  type MessagePartsResult,
  type MessageToolPartGroup,
}
