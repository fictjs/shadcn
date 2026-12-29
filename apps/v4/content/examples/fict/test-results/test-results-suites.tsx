import { CodeBlock, CodeBlockContent } from '@/components/ui/code-block'
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'

type Result = { name: string; status: 'passed' | 'failed' | 'skipped'; error?: string }
type Suite = { file: string; tests: Result[] }

const suites: Suite[] = [
  { file: 'theme.test.ts', tests: [
    { name: 'reads the system theme', status: 'passed' },
    { name: 'persists a selection', status: 'passed' },
  ] },
  { file: 'menu.test.ts', tests: [
    { name: 'opens with Enter', status: 'passed' },
    { name: 'returns focus', status: 'failed', error: 'Expected focus on the trigger\nReceived document.body\n    at menu.test.ts:42:9' },
    { name: 'renders on touch', status: 'skipped' },
  ] },
]

function TestSuite(props: { suite: Suite }) {
  const { suite } = props
  const failures = () => suite.tests.filter(test => test.status === 'failed').length
  return (
    <TraceCollapsible defaultOpen={failures() > 0}>
      <TraceCollapsibleTrigger>
        <TraceLine status={failures() ? 'error' : undefined}>
          <TraceIcon>{failures() ? '!' : '✓'}</TraceIcon>
          <TraceTitle>{suite.file}</TraceTitle>
          <TraceDescription>{suite.tests.length} tests · {failures()} failed</TraceDescription>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <Trace>
          {suite.tests.map(test => (
            <div key={test.name} class="grid gap-1">
              <TraceLine status={test.status === 'failed' ? 'error' : test.status === 'skipped' ? 'pending' : undefined}>
                <TraceTitle>{test.name}</TraceTitle>
                <TraceDescription>{test.status}</TraceDescription>
              </TraceLine>
              {test.error && (
                <CodeBlock size="sm" variant="destructive">
                  <CodeBlockContent wrap>{test.error}</CodeBlockContent>
                </CodeBlock>
              )}
            </div>
          ))}
        </Trace>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

export default function TestResultsSuitesExample() {
  return (
    <Trace class="max-w-md">
      {suites.map(suite => <TestSuite key={suite.file} suite={suite} />)}
    </Trace>
  )
}
