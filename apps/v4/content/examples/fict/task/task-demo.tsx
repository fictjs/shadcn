import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, getMessageText, type UIMessage } from '@/lib/hooks/use-chat'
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

type ProgressMessage = UIMessage<unknown, { task: { done: number } }>

const steps = ['Searched for the settings panel', 'Read src/settings.tsx', 'Found 3 imports', 'Checked the route table']

const question = 'Where is the settings panel registered?'
const script = createChat<ProgressMessage>()
  .user(question)
  .assistant(({ writer }) => {
    for (let done = 0; done <= steps.length; done++) {
      writer.data({ type: 'data-task', id: 'progress', data: { done } })
      if (done < steps.length) writer.sleep(380)
    }
    writer.text('The settings route lives in src/routes.ts.')
  })

export default function TaskDemoExample() {
  const chat = useChat<ProgressMessage>({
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
  function done() {
    const part = chat.lastMessage()?.parts.find(part => part.type === 'data-task')
    return part?.data.done ?? 0
  }
  function answer() {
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
                <TraceLine status={chat.error() ? 'error' : busy() ? 'running' : undefined}>
                  <TraceIcon>
                    {chat.error() ? (
                      <CircleAlertIcon />
                    ) : busy() ? (
                      <LoaderCircleIcon class="motion-safe:animate-spin" />
                    ) : (
                      <CircleCheckIcon />
                    )}
                  </TraceIcon>
                  <TraceTitle>
                    {chat.error()
                      ? 'Could not find the route'
                      : busy()
                        ? 'Finding the route'
                        : 'Located the settings panel'}
                  </TraceTitle>
                  <TraceDescription>{done()} steps</TraceDescription>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent keepMounted>
                <Trace>
                  {steps.slice(0, done() + 1).map((step, index) => (
                    <TraceLine
                      key={step}
                      status={index < done() ? undefined : index === done() && busy() ? 'running' : 'pending'}
                    >
                      <TraceIcon>
                        {index < done() ? (
                          <CircleCheckIcon />
                        ) : index === done() && busy() ? (
                          <LoaderCircleIcon class="motion-safe:animate-spin" />
                        ) : (
                          <Circle />
                        )}
                      </TraceIcon>
                      <TraceTitle>{step}</TraceTitle>
                    </TraceLine>
                  ))}
                </Trace>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
          {answer() && <p>{answer()}</p>}
        </MessageContent>
      </Message>
      {chat.error() && <p role="alert">{chat.error()?.message}</p>}
      <Button size="sm" class="w-fit" variant="outline" onClick={replay} disabled={busy()}>
        {busy() ? 'Replaying…' : 'Replay'}
      </Button>
    </MessageGroup>
  )
}
