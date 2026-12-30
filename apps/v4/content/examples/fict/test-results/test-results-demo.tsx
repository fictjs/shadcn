import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, getMessageText, type UIMessage } from '@/lib/hooks/use-chat'
import { type UIDataTypes } from 'ai/ui'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { CodeBlock, CodeBlockContent } from '@/components/ui/code-block'
import { Message, MessageContent, MessageGroup } from '@/components/ui/message'
import { Spinner } from '@/components/ui/spinner'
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
import { CheckIcon, CircleDashedIcon, FileCodeIcon, FlaskConicalIcon, XIcon } from '@/lib/example-icons'

type Result = { name: string; status: 'passed' | 'failed' | 'skipped'; error?: string }
type Suite = { file: string; tests: Result[] }
type ReportMessage = UIMessage<
  unknown,
  UIDataTypes,
  {
    test: { input: { target: string }; output: Suite[] }
  }
>

const suites: Suite[] = [
  {
    file: 'theme.test.ts',
    tests: [
      { name: 'reads the system theme', status: 'passed' },
      { name: 'persists a selection', status: 'passed' },
    ],
  },
  {
    file: 'menu.test.ts',
    tests: [
      { name: 'opens with Enter', status: 'passed' },
      {
        name: 'returns focus',
        status: 'failed',
        error: 'Expected focus on the trigger\nReceived document.body\n    at menu.test.ts:42:9',
      },
      { name: 'renders on touch', status: 'skipped' },
    ],
  },
]

const question = 'Run the theme and menu tests.'
const script = createChat<ReportMessage>()
  .user(question)
  .assistant(({ writer }) => {
    writer
      .tool('test', { input: { target: 'ui' } })
      .sleep(640)
      .output(suites)
    writer.text('One focus test failed and one touch test was skipped.')
  })

function TestSummary(props: { suites: Suite[] }) {
  const tests = () => props.suites.flatMap(suite => suite.tests)
  const count = (status: Result['status']) => tests().filter(test => test.status === status).length
  return (
    <TraceCollapsible defaultOpen>
      <TraceCollapsibleTrigger>
        <TraceLine>
          <TraceIcon>
            <FlaskConicalIcon />
          </TraceIcon>
          <TraceTitle>Ran {tests().length} tests</TraceTitle>
          <TraceDescription>
            {count('passed')} passed · {count('failed')} failed · {count('skipped')} skipped
          </TraceDescription>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <Trace>
          {props.suites.map(suite => (
            <TestSuite key={suite.file} suite={suite} />
          ))}
        </Trace>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

function TestSuite(props: { suite: Suite }) {
  const { suite } = props
  const failures = () => suite.tests.filter(test => test.status === 'failed').length
  return (
    <TraceCollapsible defaultOpen={failures() > 0}>
      <TraceCollapsibleTrigger>
        <TraceLine status={failures() ? 'error' : undefined}>
          <TraceIcon>
            <FileCodeIcon />
          </TraceIcon>
          <TraceTitle>{suite.file}</TraceTitle>
          <TraceDescription>
            {suite.tests.length} tests · {failures()} failed
          </TraceDescription>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent keepMounted>
        <Trace>
          {suite.tests.map(test =>
            test.status === 'failed' ? (
              <TraceCollapsible key={test.name} defaultOpen>
                <TraceCollapsibleTrigger>
                  <TraceLine status="error">
                    <TraceIcon>
                      <XIcon />
                    </TraceIcon>
                    <TraceTitle>{test.name}</TraceTitle>
                    <TraceDescription>failed</TraceDescription>
                  </TraceLine>
                </TraceCollapsibleTrigger>
                <TraceCollapsibleContent keepMounted>
                  <CodeBlock size="sm" variant="destructive">
                    <CodeBlockContent wrap>{test.error ?? 'No further details'}</CodeBlockContent>
                  </CodeBlock>
                </TraceCollapsibleContent>
              </TraceCollapsible>
            ) : (
              <TraceLine key={test.name} status={test.status === 'skipped' ? 'pending' : undefined}>
                <TraceIcon>{test.status === 'skipped' ? <CircleDashedIcon /> : <CheckIcon />}</TraceIcon>
                <TraceTitle>{test.name}</TraceTitle>
                <TraceDescription>{test.status}</TraceDescription>
              </TraceLine>
            ),
          )}
        </Trace>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

export default function TestResultsDemoExample() {
  const chat = useChat<ReportMessage>({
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
  function results() {
    const part = chat.lastMessage()?.parts.find(part => part.type === 'tool-test')
    return part?.state === 'output-available' ? part.output : []
  }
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
            {results().length === 0 && busy() && (
              <TraceLine status="running">
                <Spinner /> Running tests
              </TraceLine>
            )}
            {results().length > 0 && <TestSummary suites={results()} />}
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
