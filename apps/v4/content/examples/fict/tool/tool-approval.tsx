import { createChat } from '@shadcn/helpers/ai-sdk'
import { lastAssistantMessageIsCompleteWithApprovalResponses, type UIDataTypes } from 'ai/ui'
import { useChat, type UIMessage } from '@/lib/hooks/use-chat'
import {
  Trace,
  TraceLine,
  TraceIcon,
  TraceTitle,
  TraceDescription,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
} from '@/components/ui/trace'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item'
import { Message, MessageContent, MessageGroup } from '@/components/ui/message'
import { CircleCheckIcon, LoaderCircleIcon, TerminalIcon } from '@/lib/example-icons'

type PreviewMessage = UIMessage<
  unknown,
  UIDataTypes,
  {
    renderPreview: { input: { theme: string }; output: { pages: number } }
  }
>

const question = 'Generate a draft of the theme guide.'
const script = createChat<PreviewMessage>()
  .user(question)
  .assistant(({ writer }) => {
    writer.reasoning('A preview renders three sample pages locally. Ask for approval before rendering.', {
      delayMs: 12,
    })
    writer.tool('renderPreview', {
      input: { theme: 'Lagoon' },
      needsApproval: true,
      output: { pages: 3 },
    })
  })
  .assistant(({ writer, toolCall }) => {
    writer.text(toolCall?.approved ? 'The preview is ready.' : 'No preview was generated.')
  })

export default function ToolApprovalExample() {
  const chat = useChat<PreviewMessage>({
    transport: script.transport({ delayMs: 24 }),
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
  })
  const busy = () => chat.status() === 'streaming' || chat.status() === 'submitted'
  function decide(id: string, approved: boolean) {
    if (!busy()) void chat.addToolApprovalResponse({ id, approved })
  }
  function start() {
    if (busy()) return
    chat.clearError()
    if (chat.messages().length === 0) void chat.sendMessage({ text: question })
    else chat.setMessages([])
  }
  return (
    <MessageGroup class="w-full max-w-md gap-3 text-sm">
      <Message align="end">
        <MessageContent>
          <Bubble align="end" variant="muted">
            <BubbleContent>{question}</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      {chat.messages().map(message =>
        message.role === 'assistant' ? (
          <Message key={message.id}>
            <MessageContent>
              {message.parts.map((part, index) =>
                part.type === 'reasoning' ? (
                  <Trace key={index}>
                    <TraceCollapsible defaultOpen>
                      <TraceCollapsibleTrigger>
                        <TraceLine status={part.state === 'streaming' ? 'running' : undefined}>
                          <TraceIcon>
                            {part.state === 'streaming' ? (
                              <LoaderCircleIcon class="motion-safe:animate-spin" />
                            ) : (
                              <CircleCheckIcon />
                            )}
                          </TraceIcon>
                          <TraceTitle>{part.state === 'streaming' ? 'Thinking' : 'Thought'}</TraceTitle>
                        </TraceLine>
                      </TraceCollapsibleTrigger>
                      <TraceCollapsibleContent>
                        <p class="text-muted-foreground">{part.text}</p>
                      </TraceCollapsibleContent>
                    </TraceCollapsible>
                  </Trace>
                ) : part.type === 'tool-renderPreview' ? (
                  part.state === 'approval-requested' ? (
                    <Item key={part.toolCallId} variant="outline">
                      <ItemContent>
                        <ItemTitle>Allow renderPreview?</ItemTitle>
                        <ItemDescription>Theme {part.input.theme}</ItemDescription>
                      </ItemContent>
                      <ItemActions>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy()}
                          onClick={() => decide(part.approval.id, false)}
                        >
                          Decline
                        </Button>
                        <Button size="sm" disabled={busy()} onClick={() => decide(part.approval.id, true)}>
                          Approve
                        </Button>
                      </ItemActions>
                    </Item>
                  ) : (
                    <Trace key={part.toolCallId}>
                      <TraceLine
                        status={
                          part.state === 'output-error'
                            ? 'error'
                            : busy() && part.state !== 'output-denied' && part.state !== 'output-available'
                              ? 'running'
                              : undefined
                        }
                      >
                        <TraceIcon>
                          <TerminalIcon />
                        </TraceIcon>
                        <TraceTitle>renderPreview</TraceTitle>
                        <TraceDescription>
                          {part.state === 'output-available'
                            ? part.output.pages + ' pages'
                            : part.state === 'output-denied' ||
                                (part.state === 'approval-responded' && !part.approval.approved)
                              ? 'Declined'
                              : part.state === 'output-error'
                                ? 'Failed'
                                : 'Preparing'}
                        </TraceDescription>
                      </TraceLine>
                    </Trace>
                  )
                ) : part.type === 'text' ? (
                  <p key={index}>{part.text}</p>
                ) : null,
              )}
            </MessageContent>
          </Message>
        ) : null,
      )}
      {chat.error() && <p role="alert">{chat.error()?.message}</p>}
      <Button class="w-fit" size="sm" variant="outline" disabled={busy()} onClick={start}>
        {chat.messages().length === 0 ? 'Start' : 'Reset'}
      </Button>
    </MessageGroup>
  )
}
