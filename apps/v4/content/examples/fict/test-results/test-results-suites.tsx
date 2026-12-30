import { CodeBlock, CodeBlockContent } from '@/components/ui/code-block'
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

export default function TestResultsSuitesExample() {
  return (
    <Trace class="max-w-md">
      <TestSummary suites={suites} />
    </Trace>
  )
}
