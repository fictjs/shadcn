import type { DynamicToolUIPart } from 'ai/ui'
import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, getMessageText } from '@/lib/hooks/use-chat'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { CodeBlock, CodeBlockContent } from '@/components/ui/code-block'
import { Message, MessageContent, MessageGroup } from '@/components/ui/message'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace'
import { ArrowUpRightIcon, CircleAlertIcon, CircleCheckIcon, GlobeIcon, LoaderCircleIcon } from '@/lib/example-icons'

const question = 'Why does the frozen install fail in CI?'
const script = createChat()
  .user(question)
  .assistant(({ writer }) => {
    writer.reasoning('Compare the manifest and lockfile in the last commit, then check a frozen install.', {
      delayMs: 16,
    })
    writer.tool('pnpm --version', { dynamic: true, input: {} }).sleep(350).output('9.1.1')
    writer
      .tool('git diff --stat HEAD~1', { dynamic: true, input: {} })
      .sleep(450)
      .output('package.json | 2 +-\n1 file changed, 1 insertion(+), 1 deletion(-)')
    writer
      .tool('pnpm install --frozen-lockfile', { dynamic: true, input: {} })
      .sleep(500)
      .error('ERR_PNPM_OUTDATED_LOCKFILE: pnpm-lock.yaml does not match package.json')
    writer.sourceUrl({ url: 'https://pnpm.io/cli/install#--frozen-lockfile', title: 'Frozen lockfiles' })
    writer.sourceUrl({ url: 'https://pnpm.io/continuous-integration', title: 'Continuous integration' })
    writer.text('Only package.json changed. Run pnpm install locally and commit the updated pnpm-lock.yaml.')
  })
function CommandRow(props: { part: DynamicToolUIPart; initiallyOpen: boolean }) {
  const { part } = props
  return (
    <TraceCollapsible defaultOpen={props.initiallyOpen}>
      <TraceCollapsibleTrigger>
        <TraceLine
          status={part.state === 'output-error' ? 'error' : part.state === 'output-available' ? undefined : 'running'}
        >
          <TraceIcon>
            {part.state === 'output-error' ? (
              <CircleAlertIcon />
            ) : part.state === 'output-available' ? (
              <CircleCheckIcon />
            ) : (
              <LoaderCircleIcon class="motion-safe:animate-spin" />
            )}
          </TraceIcon>
          <TraceTitle>
            {part.state === 'output-error' ? 'Failed to run' : part.state === 'output-available' ? 'Ran' : 'Running'}{' '}
            {part.toolName}
          </TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <CodeBlock size="sm" variant={part.state === 'output-error' ? 'destructive' : 'default'}>
          <CodeBlockContent
            wrap
            value={part.state === 'output-error' ? part.errorText : String(part.output ?? 'Running…')}
          />
        </CodeBlock>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}
export default function TraceDemo() {
  const chat = useChat({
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
  function sources() {
    const parts = chat.lastMessage()?.parts ?? []
    const urls = parts.filter(part => part.type === 'source-url').filter(part => /^https?:\/\//i.test(part.url))
    return urls.filter((part, index) => urls.findIndex(item => item.url === part.url) === index)
  }
  function response() {
    const message = chat.lastMessage()
    return message?.role === 'assistant' ? getMessageText(message) : ''
  }
  const summary = () => chat.lastMessage()?.parts.find(part => part.type === 'reasoning')
  const commands = () => chat.lastMessage()?.parts.filter(part => part.type === 'dynamic-tool') ?? []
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
        <MessageContent class="gap-4">
          <Trace>
            {summary() ? (
              <TraceCollapsible>
                <TraceCollapsibleTrigger>
                  <TraceLine status={summary()?.state === 'streaming' ? 'running' : undefined}>
                    <TraceIcon>
                      {summary()?.state === 'streaming' ? (
                        <LoaderCircleIcon class="motion-safe:animate-spin" />
                      ) : (
                        <CircleCheckIcon />
                      )}
                    </TraceIcon>
                    <TraceTitle>{summary()?.state === 'streaming' ? 'Thinking' : 'Thought'}</TraceTitle>
                  </TraceLine>
                </TraceCollapsibleTrigger>
                <TraceCollapsibleContent>
                  <p class="text-muted-foreground">{summary()?.text}</p>
                </TraceCollapsibleContent>
              </TraceCollapsible>
            ) : null}
            {commands().map((part, index) => (
              <CommandRow key={part.toolCallId} part={part} initiallyOpen={index === 1} />
            ))}
            {sources().length > 0 && (
              <TraceCollapsible>
                <TraceCollapsibleTrigger>
                  <TraceLine>
                    <TraceIcon>
                      <GlobeIcon />
                    </TraceIcon>
                    <TraceTitle>Used {sources().length} sources</TraceTitle>
                  </TraceLine>
                </TraceCollapsibleTrigger>
                <TraceCollapsibleContent>
                  <Trace>
                    {sources().map(source => (
                      <a key={source.url} href={source.url} target="_blank" rel="noreferrer" class="hover:underline">
                        <TraceLine>
                          <TraceIcon>
                            <GlobeIcon />
                          </TraceIcon>
                          <TraceTitle>
                            {source.title || source.url}
                            <span class="sr-only"> (opens in a new tab)</span>
                          </TraceTitle>
                          <TraceIcon>
                            <ArrowUpRightIcon />
                          </TraceIcon>
                        </TraceLine>
                      </a>
                    ))}
                  </Trace>
                </TraceCollapsibleContent>
              </TraceCollapsible>
            )}
          </Trace>
          {response() && <p>{response()}</p>}
        </MessageContent>
      </Message>
      {chat.error() && <p role="alert">{chat.error()?.message}</p>}
      <Button variant="outline" size="sm" class="w-fit" onClick={replay} disabled={busy()}>
        {busy() ? 'Replaying…' : 'Replay'}
      </Button>
    </MessageGroup>
  )
}
