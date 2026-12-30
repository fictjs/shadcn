import { renderToString } from '@fictjs/ssr'
import { jsx } from 'fict/jsx-runtime'
import { describe, expect, it } from 'vitest'

import {
  MessageParts, createMessageParts, getMessagePartComponent,
  type MessagePartComponents,
} from '../packages/message-parts/src'

describe('message part indexing', () => {
  it('keeps protocol order intact when preparing display order and grouped views', () => {
    const message = { role: 'assistant', parts: [
      { type: 'text' }, { type: 'source-url', sourceId: 'a' }, { type: 'tool-call', toolName: 'search', callId: '1' },
      { type: 'thinking' }, { type: 'tool-result', toolCallId: '1' }, { type: 'reasoning-file' },
      { type: 'image' }, { type: 'data-weather' }, { type: 'step_start' }, { type: 'text' },
    ] }
    const result = createMessageParts(message)
    expect(result.role).toBe('assistant')
    expect(result.protocol.map(item => item.part)).toEqual(message.parts)
    expect(result.all.map(item => item.index)).toEqual([3, 2, 4, 5, 6, 0, 9, 1, 7, 8])
    expect(result.tools[0]).toMatchObject({ name: 'search', toolCallId: '1', call: { index: 2 }, result: { index: 4 } })
    expect(result.toolParts).toEqual(result.tools[0].items)
    expect(result.texts).toBe(result.text)
    expect(result.data[0].name).toBe('weather')
    expect(result.sources[0].key).toBe('source-url:a')
    expect(result.steps[0].kind).toBe('step-start')
    expect(result.reasoningFiles[0].part).toBe(message.parts[5])
    expect(createMessageParts(message, { order: 'protocol' }).all).toEqual(result.protocol)
    expect(createMessageParts(message, { order: ['file'] }).all[0]).toEqual(result.files[0])
    const reversed = createMessageParts(message, { order: parts => parts.reverse() })
    expect(reversed.protocol).toEqual(result.protocol)
    expect(reversed.all[0].index).toBe(9)
    expect(createMessageParts({ ...message, role: 'user' }).all[0].index).toBe(6)
  })

  it('adapts other schemas and keeps repeated sibling keys unique', () => {
    const message = { chunks: ['call', 'reply', 'subtitle'] }
    const result = createMessageParts(message, {
      adapter: {
        getParts: value => value.chunks,
        getRole: () => 'assistant',
        getPartKind: () => 'tool',
        getToolCallId: () => 'run',
        isToolCall: part => part === 'call',
        isToolResult: part => part === 'reply',
      },
      classifyPart: part => part === 'subtitle' ? { kind: 'text' } : undefined,
      getKey: (_, i) => i === 2 ? 'same:1' : 'same',
    })
    expect(result.tools[0].call?.part).toBe('call')
    expect(result.tools[0].result?.part).toBe('reply')
    expect(result.text[0].part).toBe('subtitle')
    expect(new Set(result.protocol.map(item => item.key)).size).toBe(3)
    expect(createMessageParts(null).all).toEqual([])
  })

  it('resolves type, named tool, kind, and fallback in that order without inherited keys', () => {
    const exact = () => 'exact'
    const tool = () => 'named'
    const generic = () => 'tool'
    const fallback = () => 'other'
    const components: MessagePartComponents = {
      types: { 'tool-x': exact }, tools: { x: tool }, tool: generic, fallback,
    }
    const result = createMessageParts({ parts: [
      { type: 'tool-x' }, { type: 'dynamic-tool', toolName: 'x' },
      { type: 'tool-constructor' }, { type: 'toString' }, { type: 'custom' },
    ] }, { classifyPart: (_, { index }) => index === 4 ? { kind: '__proto__' } : undefined })
    expect(result.protocol.map(item => getMessagePartComponent(item, components)))
      .toEqual([exact, tool, generic, fallback, fallback])
    expect(result.get('__proto__')).toHaveLength(1)
    expect(result.get('constructor')).toEqual([])
  })

  it('server renders supplied content with wrappers and leaves unhandled parts out', () => {
    const parts = createMessageParts({ parts: [
      { type: 'text', value: '<one>' }, { type: 'data-note', value: 'two' }, { type: 'unknown', value: 'three' },
    ] })
    const content = renderToString(() => MessageParts({
      parts,
      components: {
        text: ({ part }) => part.value,
        dataTypes: { note: ({ part }) => jsx('strong', { children: part.value }) },
      },
      renderPart: ({ item, children }) => jsx('p', { 'data-index': item.index, children }),
    })).replace(/<!--[\s\S]*?-->/g, '')
    expect(content).toContain('<p data-index="0">&lt;one&gt;</p>')
    expect(content).toContain('<p data-index="1"><strong>two</strong></p>')
    expect(content).not.toContain('three')
  })
})
