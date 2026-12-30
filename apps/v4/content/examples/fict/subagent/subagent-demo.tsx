import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, getMessageText, type UIMessage } from '@/lib/hooks/use-chat'
import { type UIDataTypes } from 'ai/ui'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Message, MessageContent, MessageGroup } from '@/components/ui/message'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace'
import { Circle, CircleAlertIcon, CircleCheckIcon, LoaderCircleIcon } from '@/lib/example-icons'

type Report = { completed: number; finding?: string }
type ReviewMessage = UIMessage<
  unknown,
  UIDataTypes,
  {
    review: { input: { task: string }; output: Report }
  }
>

const steps = ['Read the manifest', 'Check peer ranges', 'Review the lockfile']

const question = 'Why did the install change?'
const script = createChat<ReviewMessage>()
  .user(question)
  .assistant(({ writer }) => {
    const review = writer.tool('review', { input: { task: 'Review dependencies' } })
    for (let index = 0; index < steps.length; index++) {
      review.output({ completed: index }, { preliminary: true }).sleep(420)
    }
    review.output({ completed: steps.length, finding: 'The lockfile includes a newer peer.' })
    writer.text('The peer range allows a newer patch version.')
  })

export default function SubagentDemoExample() {
  const chat = useChat<ReviewMessage>({
    messages: script.get(),
    transport: script.transport({ delayMs: 16 }),
  })
  const busy = () => chat.status() === 'submitted' || chat.status() === 'streaming'
  function replay() {
    if (busy()) return
    chat.clearError()
    chat.setMessages([])
    void chat.sendMessage({ text: question })
  }
  function current() {
    return chat.lastMessage()?.parts.find(part => part.type === 'tool-review')
  }
  function report() {
    const part = current()
    return part?.state === 'output-available' ? part.output : undefined
  }
  function active() {
    const part = current()
    return busy() && (part?.state !== 'output-available' || part.preliminary === true)
  }
  const done = () => report()?.completed ?? 0
  function response() {
    const message = chat.lastMessage()
    return message?.role === 'assistant' ? getMessageText(message) : ''
  }
  return (
    <MessageGroup class="w-full max-w-md gap-4 text-sm">
      <Message align="end">
        <MessageContent>
          <Bubble align="end" variant="muted">
            <BubbleContent>{question}</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageContent class="gap-3">
          <Trace class="max-w-md">
            <TraceCollapsible defaultOpen>
              <TraceCollapsibleTrigger>
                <TraceLine
                  status={
                    chat.error() || current()?.state === 'output-error' ? 'error' : active() ? 'running' : undefined
                  }
                >
                  <TraceIcon>
                    {chat.error() || current()?.state === 'output-error' ? (
                      <CircleAlertIcon />
                    ) : active() ? (
                      <LoaderCircleIcon class="motion-safe:animate-spin" />
                    ) : (
                      <CircleCheckIcon />
                    )}
                  </TraceIcon>
                  <TraceTitle>Dependency reviewer</TraceTitle>
                  <TraceDescription>
                    {chat.error() || current()?.state === 'output-error' ? 'Failed' : active() ? 'Working' : 'Complete'}
                  </TraceDescription>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent keepMounted>
                <Trace>
                  {steps.slice(0, done() + 1).map((step, index) => (
                    <TraceLine
                      key={step}
                      status={index < done() ? undefined : index === done() && active() ? 'running' : 'pending'}
                    >
                      <TraceIcon>
                        {index < done() ? (
                          <CircleCheckIcon />
                        ) : index === done() && active() ? (
                          <LoaderCircleIcon class="motion-safe:animate-spin" />
                        ) : (
                          <Circle />
                        )}
                      </TraceIcon>
                      <TraceTitle>{step}</TraceTitle>
                    </TraceLine>
                  ))}
                </Trace>
                {report()?.finding && <p class="mt-2">{report()?.finding}</p>}
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
          {response() && <p>{response()}</p>}
        </MessageContent>
      </Message>
      {chat.error() && <p role="alert">{chat.error()?.message}</p>}
      <Button size="sm" class="w-fit" variant="outline" onClick={replay} disabled={busy()}>
        {busy() ? 'Replaying…' : 'Replay'}
      </Button>
    </MessageGroup>
  )
}
