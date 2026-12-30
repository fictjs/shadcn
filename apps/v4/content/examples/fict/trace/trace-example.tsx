import { $state, Fragment, type FictNode } from 'fict'
import {
  ArrowUpRight as ArrowUpRightIcon,
  BookOpen as BookOpenIcon,
  Brain as BrainIcon,
  ChevronRight as ChevronRightIcon,
  FileSearch as FileSearchIcon,
  FileText as FileTextIcon,
  Globe as GlobeIcon,
  Link as LinkIcon,
  Search as SearchIcon,
  Sun as SunIcon,
  Terminal as TerminalIcon,
} from 'lucide'
import { Icon } from '@/components/ui/icon'
import { useChat } from '@/lib/hooks/use-chat'
import {
  isToolUIPart,
  lastAssistantMessageIsCompleteWithApprovalResponses,
  type UIDataTypes,
  type UIMessage,
} from 'ai/ui'

import { createChat } from '@shadcn/helpers/ai-sdk'
import { Example, ExampleWrapper } from '@/components/ui/example'
import { Badge } from '@/components/ui/badge'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle } from '@/components/ui/code-block'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Message, MessageContent } from '@/components/ui/message'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace'

const BUILD_SUMMARY = `Build log summary

Dependency installation and compilation take less than a minute. Image optimization takes almost four minutes on every deploy.

The cache key includes the commit hash. Using the lockfile and image directory as cache inputs lets unchanged images carry over to the next build.`

export default function TraceExample() {
  return (
    <ExampleWrapper>
      <TraceChat />
      <TraceRows />
      <TraceToolCalls />
      <TraceReasoning />
      <TraceChainOfThought />
      <TraceTask />
      <TraceSources />
      <TraceTurn />
    </ExampleWrapper>
  )
}

type ChatbotMessage = UIMessage<
  unknown,
  UIDataTypes,
  {
    getWeather: {
      input: { city: string }
      output: { location: string; temperature: number; condition: string }
    }
    searchWikipedia: {
      input: { query: string }
      output: { results: { title: string; url: string }[] }
    }
    fetchPage: {
      input: { url: string }
      output: { status: number; title: string; excerpt: string }
    }
    readFile: {
      input: { path: string }
      output: { path: string; content: string }
    }
    runCommand: {
      input: { command: string }
      output: { stdout: string }
    }
  }
>

type ChatbotPart = ChatbotMessage['parts'][number]

type ReasoningPart = Extract<ChatbotPart, { type: 'reasoning' }>

type ToolPart = Extract<ChatbotPart, { toolCallId: string }>

type ApprovalResponse = { id: string; approved: boolean }

const README = `# Acme Chat

A chat app built with Fict and the AI SDK.

## Getting started

pnpm install
pnpm dev

## Chat route

The demo replays local messages with the AI SDK transport.`

const chatbot = createChat<ChatbotMessage>()
  .user("What's the weather in Lisbon and Tokyo?")
  .sleep(800)
  .assistant(({ writer }) => {
    writer.reasoning(
      "Checking local weather data for Lisbon and Tokyo.",
    )
    writer
      .tool('getWeather', { input: { city: 'Lisbon' } })
      .sleep(1200)
      .output({
        location: 'Lisbon, Portugal',
        temperature: 18,
        condition: 'Mainly clear',
      })
    writer
      .tool('getWeather', { input: { city: 'Tokyo' } })
      .sleep(600)
      .output({
        location: 'Tokyo, Japan',
        temperature: 26,
        condition: 'Clear sky',
      })
    writer.text('Lisbon is 18°C and mainly clear. Tokyo is warmer at 26°C under a clear sky.')
  })
  .user('Search Wikipedia for the Voyager probes and summarise with sources.')
  .sleep(800)
  .assistant(({ writer }) => {
    writer.reasoning(
      'Reviewing the Voyager program overview and the Voyager 1 article.',
    )
    writer
      .tool('searchWikipedia', { input: { query: 'Voyager probes' } })
      .sleep(1000)
      .output({
        results: [
          {
            title: 'Voyager program',
            url: 'https://en.wikipedia.org/wiki/Voyager_program',
          },
          {
            title: 'Voyager 1',
            url: 'https://en.wikipedia.org/wiki/Voyager_1',
          },
          {
            title: 'Voyager 2',
            url: 'https://en.wikipedia.org/wiki/Voyager_2',
          },
        ],
      })
    writer
      .tool('fetchPage', {
        input: { url: 'https://en.wikipedia.org/wiki/Voyager_1' },
      })
      .sleep(900)
      .output({
        status: 200,
        title: 'Voyager 1 - Wikipedia',
        excerpt:
          'Voyager 1 is a space probe launched by NASA on September 5, 1977. It is the most distant human-made object from Earth.',
      })
    writer.text(
      'NASA launched both Voyager probes in 1977 to study the outer planets. Both have since reached interstellar space, and Voyager 1 is the most distant human-made object from Earth.',
    )
    writer.sourceUrl({
      url: 'https://en.wikipedia.org/wiki/Voyager_program',
      title: 'Voyager program',
    })
    writer.sourceUrl({
      url: 'https://en.wikipedia.org/wiki/Voyager_1',
      title: 'Voyager 1',
    })
  })
  .user('Read the README and the changelog, then check the Node version.')
  .sleep(800)
  .assistant(({ writer }) => {
    writer.reasoning("Reading two sample files. The simulated command needs approval.")
    writer
      .tool('readFile', { input: { path: 'README.md' } })
      .sleep(700)
      .output({ path: 'README.md', content: README })
    writer
      .tool('readFile', { input: { path: 'CHANGELOG.md' } })
      .sleep(500)
      .error("ENOENT: no such file or directory, open 'CHANGELOG.md'")
    writer.tool('runCommand', {
      input: { command: 'node --version' },
      needsApproval: true,
      output: { stdout: 'v24.18.0' },
    })
  })
  .assistant(({ writer, toolCall }) => {
    writer.text(
      toolCall?.approved
        ? 'The README covers setup and the chat route. There is no changelog. The project runs on Node v24.18.0.'
        : "The README covers setup and the chat route. There is no changelog. I didn't run the command.",
    )
  })

function TraceChat() {
  const feed = useChat<ChatbotMessage>({
    messages: chatbot.get(0),
    transport: chatbot.transport({ delayMs: 12 }),
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
  })
  const busy = () => feed.status() === 'submitted' || feed.status() === 'streaming'
  const next = () => chatbot.next(feed.messages())
  function handleClick() {
    if (busy()) return
    feed.clearError()
    const message = next()
    if (message) void feed.sendMessage(message)
    else feed.setMessages([])
  }

  const last = () => feed.messages().at(-1)
  const waiting = () => last()?.parts.some(part => isToolUIPart(part) && part.state === 'approval-requested')
  function respond(response: ApprovalResponse) {
    void feed.addToolApprovalResponse(response)
  }

  return (
    <Example title="Chat" containerClassName="md:col-span-2">
      <div class="flex min-h-96 w-full max-w-xl flex-col gap-6 text-sm">
        {feed.messages().map((message) => (
          <ChatbotMessageItem
            key={message.id}
            message={message}
            isStreaming={busy() && message.id === last()?.id}
            onApprovalResponse={respond}
          />
        ))}
        {feed.status() === 'submitted' && (
          <Trace>
            <ActivityRow status="running" icon={<BrainGlyph />} title="Thinking" />
          </Trace>
        )}
        {feed.error() && <p role="alert">{feed.error()?.message}</p>}
        <Button
          variant="outline"
          size="sm"
          class="mt-auto self-start"
          disabled={busy() || waiting()}
          onClick={handleClick}
        >
          {next() ? 'Send message' : 'Reset'}
        </Button>
      </div>
    </Example>
  )
}

function ChatbotMessageItem({
  message,
  isStreaming,
  onApprovalResponse,
}: {
  message: ChatbotMessage
  isStreaming: boolean
  onApprovalResponse: (response: ApprovalResponse) => void
}) {
  if (message.role === 'user') {
    return (
      <Message align="end">
        <MessageContent>
          <Bubble align="end" variant="muted">
            <BubbleContent>
              {message.parts.map((part) => (part.type === 'text' ? part.text : '')).join('')}
            </BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
    )
  }

  const { runs, sources } = groupParts(message.parts)

  return (
    <Message align="start">
      <MessageContent class="gap-3">
        {runs.map((run) => {
          if (run.type === 'text') {
            return (
              <p key={run.key} class="leading-relaxed">
                {run.text}
              </p>
            )
          }

          if (run.type === 'approval') {
            return <ToolApproval key={run.key} part={run.part} onApprovalResponse={onApprovalResponse} />
          }

          return (
            <Trace key={run.key}>
              {run.parts.map((part, index) =>
                part.type === 'reasoning' ? (
                  <ReasoningActivity key={`reasoning-${index}`} part={part} isStreaming={isStreaming} />
                ) : (
                  <ToolActivity key={part.toolCallId} part={part} isStreaming={isStreaming} />
                ),
              )}
            </Trace>
          )
        })}
        {!isStreaming && sources.length > 0 && (
          <Trace>
            <ActivityRow icon={<LinkGlyph />} title={`Used ${sources.length} sources`}>
              <Trace>
                {sources.map((source) => (
                  <LinkActivity key={source.url} href={source.url} title={source.title ?? source.url} />
                ))}
              </Trace>
            </ActivityRow>
          </Trace>
        )}
      </MessageContent>
    </Message>
  )
}

// Each run of reasoning and tool parts becomes one group. A text part or a
// pending approval ends the run. Sources are shown once at the end.
function groupParts(parts: ChatbotPart[]) {
  const runs: (
    | { type: 'text'; key: string; text: string }
    | { type: 'approval'; key: string; part: ToolPart }
    | { type: 'activity'; key: string; parts: (ReasoningPart | ToolPart)[] }
  )[] = []
  const sources: Extract<ChatbotPart, { type: 'source-url' }>[] = []

  parts.forEach((part, index) => {
    const last = runs.at(-1)

    if (part.type === 'source-url') {
      if (!sources.some((source) => source.url === part.url)) {
        sources.push(part)
      }
      return
    }

    if (part.type === 'text') {
      if (last?.type === 'text') {
        last.text += part.text
      } else if (part.text.trim()) {
        runs.push({ type: 'text', key: `text-${index}`, text: part.text })
      }
      return
    }

    if (isToolUIPart(part) && part.state === 'approval-requested') {
      runs.push({ type: 'approval', key: part.toolCallId, part })
      return
    }

    if (part.type === 'reasoning' || isToolUIPart(part)) {
      if (last?.type === 'activity') {
        last.parts.push(part)
      } else {
        runs.push({ type: 'activity', key: `activity-${index}`, parts: [part] })
      }
    }
  })

  return { runs, sources }
}

function ReasoningActivity({ part, isStreaming }: { part: ReasoningPart; isStreaming: boolean }) {
  const running = isStreaming && part.state === 'streaming'
  const text = part.text.trim()
  let open = $state<boolean | undefined>(undefined)
  function setOpen(value: boolean | undefined) {
    open = value
  }

  if (!text) {
    return (
      <ActivityRow
        status={running ? 'running' : undefined}
        icon={<BrainGlyph />}
        title={running ? 'Working' : 'Summary'}
      />
    )
  }

  return (
    <TraceCollapsible open={open ?? running} onOpenChange={setOpen}>
      <TraceCollapsibleTrigger>
        <TraceLine status={running ? 'running' : undefined}>
          <TraceIcon>
            <BrainGlyph />
          </TraceIcon>
          <TraceTitle>{running ? 'Working' : 'Summary'}</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent class="whitespace-pre-wrap">{text}</TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

function ToolActivity({ part, isStreaming }: { part: ToolPart; isStreaming: boolean }) {
  return <>{renderTool(part, isStreaming)}</>
}

function renderTool(part: ToolPart, isStreaming: boolean) {
  const props = { part, isStreaming }

  switch (part.type) {
    case 'tool-getWeather': {
      const city = part.input?.city

      return (
        <ToolRow
          {...props}
          icon={<SunGlyph />}
          title={{
            running: `Getting weather for ${city}`,
            done: `Got weather for ${city}`,
            failed: `Couldn't get weather for ${city}`,
          }}
        >
          {part.state === 'output-available' && (
            <ToolInputOutput
              input={part.input}
              output={`${part.output.location}\n${part.output.temperature}°C, ${part.output.condition}`}
            />
          )}
        </ToolRow>
      )
    }

    case 'tool-searchWikipedia': {
      const query = part.input?.query

      return (
        <ToolRow
          {...props}
          icon={<BookGlyph />}
          title={{
            running: `Searching Wikipedia for “${query}”`,
            done: `Searched Wikipedia for “${query}”`,
            failed: `Couldn't search Wikipedia for “${query}”`,
          }}
        >
          {part.state === 'output-available' && (
            <Trace>
              {part.output.results.map((result) => (
                <LinkActivity key={result.url} href={result.url} title={result.title} />
              ))}
            </Trace>
          )}
        </ToolRow>
      )
    }

    case 'tool-fetchPage': {
      const url = part.input?.url?.replace(/^https?:\/\//, '')

      return (
        <ToolRow
          {...props}
          icon={<GlobeGlyph />}
          title={{
            running: `Fetching ${url}`,
            done: `Fetched ${url}`,
            failed: `Couldn't fetch ${url}`,
          }}
        >
          {part.state === 'output-available' && (
            <ToolInputOutput
              input={part.input}
              output={`HTTP ${part.output.status} · ${part.output.title}\n\n${part.output.excerpt}`}
            />
          )}
        </ToolRow>
      )
    }

    case 'tool-readFile': {
      if (part.state === 'output-available') {
        return <FileActivity path={part.output.path} content={part.output.content} />
      }

      const path = part.input?.path

      return (
        <ToolRow
          {...props}
          icon={<FileGlyph />}
          title={{
            running: `Reading ${path}`,
            done: `Read ${path}`,
            failed: `Couldn't read ${path}`,
          }}
        />
      )
    }

    case 'tool-runCommand': {
      const command = part.input?.command

      return (
        <ToolRow
          {...props}
          icon={<TerminalGlyph />}
          title={{
            running: `Running ${command}`,
            done: `Ran ${command}`,
            failed: `Couldn't run ${command}`,
            denied: `Denied ${command}`,
          }}
        >
          {part.state === 'output-available' && (
            <CodeBlock size="sm">
              <CodeBlockContent wrap class="max-h-64">
                {part.output.stdout}
              </CodeBlockContent>
            </CodeBlock>
          )}
        </ToolRow>
      )
    }

    default:
      return null
  }
}

// Maps a tool part's state to a row. `children` is what the finished row
// expands to show.
function ToolRow({
  part,
  isStreaming,
  icon,
  title,
  children,
}: {
  part: ToolPart
  isStreaming: boolean
  icon: FictNode
  title: {
    running: string
    done: string
    failed: string
    denied?: string
  }
  children?: FictNode
}) {
  const running = isStreaming ? 'running' : undefined
  const denied = title.denied ?? `Denied: ${title.running}`

  return part.state === 'approval-requested' ? null
    : part.state === 'output-denied' || (part.state === 'approval-responded' && !part.approval.approved) ? (
      <ActivityRow icon={icon} title={denied} />
    ) : part.state === 'output-error' ? (
      <ActivityRow status="error" icon={icon} title={title.failed}>
        <CodeBlock size="sm" variant="destructive">
          <CodeBlockContent wrap class="max-h-64">{part.errorText}</CodeBlockContent>
        </CodeBlock>
      </ActivityRow>
    ) : part.state === 'output-available' ? (
      <ActivityRow icon={icon} title={title.done}>{children}</ActivityRow>
    ) : (
      <ActivityRow status={running} icon={icon} title={title.running} />
    )
}

// Static when there is nothing to show, expandable otherwise.
function ActivityRow({
  status,
  icon,
  title,
  children,
}: {
  status?: 'running' | 'error'
  icon: FictNode
  title: FictNode
  children?: FictNode
}) {
  if (!children) {
    return (
      <TraceLine status={status}>
        <TraceIcon>{icon}</TraceIcon>
        <TraceTitle>{title}</TraceTitle>
      </TraceLine>
    )
  }

  return (
    <TraceCollapsible>
      <TraceCollapsibleTrigger>
        <TraceLine status={status}>
          <TraceIcon>{icon}</TraceIcon>
          <TraceTitle>{title}</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>{children}</TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

// A pending approval is a prompt, not activity, so it is an Item. Once
// answered, the tool part renders as a Trace row again.
function ToolApproval({
  part,
  onApprovalResponse,
}: {
  part: ToolPart
  onApprovalResponse: (response: ApprovalResponse) => void
}) {
  if (part.state !== 'approval-requested' || part.type !== 'tool-runCommand') {
    return null
  }

  const id = part.approval.id

  return (
    <Item variant="outline" size="sm">
      <ItemMedia variant="icon">
        <TerminalGlyph />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Run {part.input.command}?</ItemTitle>
        <ItemDescription>This demo replays a recorded result. No command is executed.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button size="sm" variant="outline" onClick={() => onApprovalResponse({ id, approved: false })}>
          Deny
        </Button>
        <Button size="sm" onClick={() => onApprovalResponse({ id, approved: true })}>
          Approve
        </Button>
      </ItemActions>
    </Item>
  )
}

function LinkActivity({ href, title }: { href: string; title: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      <TraceLine>
        <TraceIcon>
          <GlobeGlyph />
        </TraceIcon>
        <TraceTitle>
          {title}
          <span class="sr-only start-0 top-0"> (opens in a new tab)</span>
        </TraceTitle>
        <TraceIcon>
          <ArrowUpRightGlyph />
        </TraceIcon>
      </TraceLine>
    </a>
  )
}

function FileActivity({ path, content }: { path: string; content: string }) {
  return (
    <Sheet>
      <SheetTrigger>
        <TraceLine>
          <TraceIcon>
            <FileGlyph />
          </TraceIcon>
          <TraceTitle>Read {path}</TraceTitle>
          <TraceIcon>
            <ChevronRightGlyph />
          </TraceIcon>
        </TraceLine>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle class="font-mono">{path}</SheetTitle>
          <SheetDescription>{content.split('\n').length} lines</SheetDescription>
        </SheetHeader>
        <CodeBlock class="mx-4 mb-4 min-h-0 w-auto flex-1">
          <CodeBlockContent wrap>{content}</CodeBlockContent>
        </CodeBlock>
      </SheetContent>
    </Sheet>
  )
}

function ToolInputOutput({ input, output }: { input: unknown; output: string }) {
  return (
    <div class="flex flex-col gap-2">
      <CodeBlock size="sm">
        <CodeBlockHeader>
          <CodeBlockTitle>Input</CodeBlockTitle>
        </CodeBlockHeader>
        <CodeBlockContent wrap class="max-h-64">
          {JSON.stringify(input)}
        </CodeBlockContent>
      </CodeBlock>
      <CodeBlock size="sm">
        <CodeBlockHeader>
          <CodeBlockTitle>Output</CodeBlockTitle>
        </CodeBlockHeader>
        <CodeBlockContent wrap class="max-h-64">
          {output}
        </CodeBlockContent>
      </CodeBlock>
    </div>
  )
}

function TraceRows() {
  return (
    <Example title="Rows">
      <Trace class="max-w-md">
        <TraceLine status="running">
          <TraceIcon>
            <FileSearchGlyph />
          </TraceIcon>
          <TraceTitle>Scanning 52 files</TraceTitle>
        </TraceLine>
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceIcon>
                <TerminalGlyph />
              </TraceIcon>
              <TraceTitle>Ran node --version</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <CodeBlock size="sm">
              <CodeBlockContent wrap class="max-h-64">
                v24.18.0
              </CodeBlockContent>
            </CodeBlock>
          </TraceCollapsibleContent>
        </TraceCollapsible>
        <a href="#rows">
          <TraceLine>
            <TraceIcon>
              <FileGlyph />
            </TraceIcon>
            <TraceTitle>Read apps/v4/lib/docs.ts</TraceTitle>
            <TraceIcon>
              <ChevronRightGlyph />
            </TraceIcon>
          </TraceLine>
        </a>
        <Sheet>
          <SheetTrigger>
            <TraceLine>
              <TraceIcon>
                <FileSearchGlyph />
              </TraceIcon>
              <TraceTitle>Explored 4 files</TraceTitle>
              <TraceIcon>
                <ChevronRightGlyph />
              </TraceIcon>
            </TraceLine>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Explored 4 files</SheetTitle>
              <SheetDescription>Files read while preparing the response.</SheetDescription>
            </SheetHeader>
            <ul class="flex flex-col gap-2 px-4 font-mono text-xs">
              <li>apps/v4/lib/docs.ts</li>
              <li>apps/v4/lib/components.ts</li>
              <li>apps/v4/next.config.mjs</li>
              <li>apps/v4/package.json</li>
            </ul>
          </SheetContent>
        </Sheet>
        <Dialog>
          <DialogTrigger>
            <TraceLine>
              <TraceIcon>
                <GlobeGlyph />
              </TraceIcon>
              <TraceTitle>Searched the web for cache keys</TraceTitle>
              <TraceIcon>
                <ChevronRightGlyph />
              </TraceIcon>
            </TraceLine>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Searched the web for cache keys</DialogTitle>
              <DialogDescription>Three results were used in the response.</DialogDescription>
            </DialogHeader>
            <ul class="flex flex-col gap-2 text-sm">
              <li>Caching build outputs</li>
              <li>Image optimization reference</li>
              <li>Deploy hooks and cache keys</li>
            </ul>
          </DialogContent>
        </Dialog>
      </Trace>
    </Example>
  )
}

function TraceToolCalls() {
  return (
    <Example title="Tool Calls">
      <Trace class="max-w-md">
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine status="running">
              <TraceIcon>
                <TerminalGlyph />
              </TraceIcon>
              <TraceTitle>Running npm --version</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <CodeBlock size="sm">
              <CodeBlockContent wrap class="max-h-64">
                $ npm --version
              </CodeBlockContent>
            </CodeBlock>
          </TraceCollapsibleContent>
        </TraceCollapsible>
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceIcon>
                <GlobeGlyph />
              </TraceIcon>
              <TraceTitle>Searched the web for app getting started installation</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent class="flex flex-wrap gap-1.5">
            <Badge variant="secondary">example.com/docs/install</Badge>
            <Badge variant="secondary">example.com/blog/getting-started</Badge>
          </TraceCollapsibleContent>
        </TraceCollapsible>
        <TraceLine>
          <TraceIcon>
            <SearchGlyph />
          </TraceIcon>
          <TraceTitle>Searched for minimumReleaseAge</TraceTitle>
        </TraceLine>
        <TraceCollapsible defaultOpen>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceIcon>
                <TerminalGlyph />
              </TraceIcon>
              <TraceTitle>Ran node --version</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <CodeBlock size="sm">
              <CodeBlockContent wrap>{`$ node --version\nv24.18.0`}</CodeBlockContent>
            </CodeBlock>
          </TraceCollapsibleContent>
        </TraceCollapsible>
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine status="error">
              <TraceIcon>
                <TerminalGlyph />
              </TraceIcon>
              <TraceTitle>Failed to run pnpm --version</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <CodeBlock size="sm" variant="destructive">
              <CodeBlockContent wrap class="max-h-64">
                command not found: pnpm
              </CodeBlockContent>
            </CodeBlock>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
    </Example>
  )
}

const chat = createChat()
  .user('Why is the checkout deploy so slow?')
  .assistant(({ writer }) => {
    writer.reasoning(BUILD_SUMMARY, { delayMs: 60 })
    writer.sleep(400)
    writer.text(
      'Image optimization is the bottleneck. It reruns on every deploy because the cache key includes the commit hash. Key it on the lockfile and the image directory instead.',
    )
  })

function ThinkingTrace({ text, running }: { text: string; running: boolean }) {
  let open = $state<boolean | undefined>(undefined)
  function setOpen(value: boolean | undefined) {
    open = value
  }

  return (
    <TraceCollapsible open={open ?? (running && text.length > 0)} onOpenChange={setOpen}>
      <TraceCollapsibleTrigger>
        <TraceLine status={running ? 'running' : undefined}>
          <TraceTitle>{running ? 'Working' : 'Summary'}</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent class="whitespace-pre-wrap">{text}</TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

function TraceReasoning() {
  const feed = useChat({
    messages: chat.get(0),
    transport: chat.transport({ delayMs: 12 }),
  })
  const busy = () => feed.status() === 'submitted' || feed.status() === 'streaming'
  const next = () => chat.next(feed.messages())
  function handleClick() {
    if (busy()) return
    feed.clearError()
    const message = next()
    if (message) void feed.sendMessage(message)
    else feed.setMessages([])
  }

  return (
    <Example title="Reasoning">
      <div class="flex w-full max-w-md flex-col gap-8">
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceTitle>Build log summary</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent class="whitespace-pre-wrap">{BUILD_SUMMARY}</TraceCollapsibleContent>
        </TraceCollapsible>
        <div class="flex min-h-80 flex-col gap-4 border-t pt-8">
          {feed.messages().map((message) => {
            const live = feed.status() === 'streaming' && message === feed.messages().at(-1)
            const runs: { trace: boolean; parts: typeof message.parts }[] = []

            for (const part of message.parts) {
              const trace = part.type === 'reasoning'

              if (!trace && part.type !== 'text') {
                continue
              }

              const last = runs.at(-1)

              if (last?.trace === trace) {
                last.parts.push(part)
              } else {
                runs.push({ trace, parts: [part] })
              }
            }

            return (
              <Fragment key={message.id}>
                {runs.map((run, runIndex) =>
                  run.trace ? (
                    <Trace key={runIndex}>
                      {run.parts.map((part, index) =>
                        part.type === 'reasoning' ? (
                          <ThinkingTrace
                            key={index}
                            text={part.text}
                            running={live && part.state === 'streaming'}
                          />
                        ) : null,
                      )}
                    </Trace>
                  ) : (
                    run.parts.map((part, index) =>
                      part.type === 'text' ? (
                        <p
                          key={`${runIndex}-${index}`}
                          class={message.role === 'user' ? 'text-sm font-medium' : 'text-sm leading-relaxed'}
                        >
                          {part.text}
                        </p>
                      ) : null,
                    )
                  ),
                )}
              </Fragment>
            )
          })}
          <Button
            variant="outline"
            size="sm"
            class="mt-auto self-start"
            disabled={busy()}
            onClick={handleClick}
          >
            {next() ? 'Send message' : 'Reset'}
          </Button>
        </div>
      </div>
    </Example>
  )
}

function TraceChainOfThought() {
  return (
    <Example title="Chain of Thought">
      <TraceCollapsible class="max-w-md" defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine status="running">
            <TraceTitle>Looking into the slow deploy</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceIcon>
                    <SearchGlyph />
                  </TraceIcon>
                  <TraceTitle>Searched for the checkout build log</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent class="flex flex-wrap gap-1.5">
                <Badge variant="secondary">vercel.com</Badge>
                <Badge variant="secondary">github.com</Badge>
                <Badge variant="secondary">nextjs.org</Badge>
              </TraceCollapsibleContent>
            </TraceCollapsible>
            <TraceCollapsible defaultOpen>
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceIcon>
                    <FileGlyph />
                  </TraceIcon>
                  <TraceTitle>Read the last twelve deploys</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                Image optimization takes almost four minutes on every deploy. The other steps finish in under
                a minute.
              </TraceCollapsibleContent>
            </TraceCollapsible>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine status="running">
                  <TraceIcon>
                    <SearchGlyph />
                  </TraceIcon>
                  <TraceTitle>Searching for the cache key</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <CodeBlock size="sm">
                  <CodeBlockContent wrap class="max-h-64">
                    cache key image optimization
                  </CodeBlockContent>
                </CodeBlock>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Example>
  )
}

function TraceTask() {
  return (
    <Example title="Task">
      <TraceCollapsible class="max-w-md" defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceTitle>Found the project files</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            <TraceLine>
              <TraceIcon>
                <SearchGlyph />
              </TraceIcon>
              <TraceTitle>Searched for app/page.tsx</TraceTitle>
            </TraceLine>
            <a href="#task">
              <TraceLine>
                <TraceIcon>
                  <FileGlyph />
                </TraceIcon>
                <TraceTitle>Read app/page.tsx</TraceTitle>
                <TraceIcon>
                  <ChevronRightGlyph />
                </TraceIcon>
              </TraceLine>
            </a>
            <TraceLine>
              <TraceIcon>
                <FileSearchGlyph />
              </TraceIcon>
              <TraceTitle>Scanned 52 files</TraceTitle>
            </TraceLine>
            <a href="#task">
              <TraceLine>
                <TraceIcon>
                  <FileGlyph />
                </TraceIcon>
                <TraceTitle>Read app/layout.tsx</TraceTitle>
                <TraceIcon>
                  <ChevronRightGlyph />
                </TraceIcon>
              </TraceLine>
            </a>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Example>
  )
}

const SOURCES = [
  {
    title: 'Caching build outputs | example.com',
    href: 'https://example.com/docs/caching',
  },
  {
    title: 'Image optimization reference | example.com',
    href: 'https://example.com/docs/images',
  },
  {
    title: 'Deploy hooks and cache keys | example.com',
    href: 'https://example.com/docs/deploy-hooks',
  },
]

function TraceSources() {
  return (
    <Example title="Sources">
      <TraceCollapsible class="max-w-md" defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceTitle>Used {SOURCES.length} sources</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            {SOURCES.map((source) => (
              <a key={source.href} href={source.href} target="_blank" rel="noreferrer">
                <TraceLine>
                  <TraceIcon>
                    <GlobeGlyph />
                  </TraceIcon>
                  <TraceTitle>
                    {source.title}
                    <span class="sr-only start-0 top-0"> (opens in a new tab)</span>
                  </TraceTitle>
                  <TraceIcon>
                    <ArrowUpRightGlyph />
                  </TraceIcon>
                </TraceLine>
              </a>
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Example>
  )
}

function TraceTurn() {
  return (
    <Example title="Whole Turn" containerClassName="md:col-span-2">
      <TraceCollapsible class="max-w-md" defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine status="error">
            <TraceTitle>Worked for 2m 4s, 1 command failed</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent class="flex flex-col gap-2">
          <Trace>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceIcon>
                    <BrainGlyph />
                  </TraceIcon>
                  <TraceTitle>Build log summary</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent class="whitespace-pre-wrap">{BUILD_SUMMARY}</TraceCollapsibleContent>
            </TraceCollapsible>
            <TraceCollapsible defaultOpen>
              <TraceCollapsibleTrigger>
                <TraceLine status="error">
                  <TraceIcon>
                    <TerminalGlyph />
                  </TraceIcon>
                  <TraceTitle>Ran 3 commands, 1 failed</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <Trace>
                  <TraceCollapsible>
                    <TraceCollapsibleTrigger>
                      <TraceLine>
                        <TraceIcon>
                          <TerminalGlyph />
                        </TraceIcon>
                        <TraceTitle>Ran node --version</TraceTitle>
                      </TraceLine>
                    </TraceCollapsibleTrigger>
                    <TraceCollapsibleContent>
                      <CodeBlock size="sm">
                        <CodeBlockContent wrap class="max-h-64">
                          v24.18.0
                        </CodeBlockContent>
                      </CodeBlock>
                    </TraceCollapsibleContent>
                  </TraceCollapsible>
                  <TraceLine>
                    <TraceIcon>
                      <TerminalGlyph />
                    </TraceIcon>
                    <TraceTitle>Ran mkdir -p dist</TraceTitle>
                  </TraceLine>
                  <TraceCollapsible>
                    <TraceCollapsibleTrigger>
                      <TraceLine status="error">
                        <TraceIcon>
                          <TerminalGlyph />
                        </TraceIcon>
                        <TraceTitle>Failed to run pnpm --version</TraceTitle>
                      </TraceLine>
                    </TraceCollapsibleTrigger>
                    <TraceCollapsibleContent>
                      <CodeBlock size="sm" variant="destructive">
                        <CodeBlockContent wrap class="max-h-64">
                          command not found: pnpm
                        </CodeBlockContent>
                      </CodeBlock>
                    </TraceCollapsibleContent>
                  </TraceCollapsible>
                </Trace>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
          <p>Node is installed and pnpm is not. Reading the docs config.</p>
          <Trace>
            <a href="#whole-turn">
              <TraceLine>
                <TraceIcon>
                  <FileGlyph />
                </TraceIcon>
                <TraceTitle>Read apps/v4/lib/docs.ts</TraceTitle>
                <TraceIcon>
                  <ChevronRightGlyph />
                </TraceIcon>
              </TraceLine>
            </a>
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Example>
  )
}

function ChevronRightGlyph() {
  return <Icon icon={ChevronRightIcon} />
}

function ArrowUpRightGlyph() {
  return <Icon icon={ArrowUpRightIcon} />
}

function BrainGlyph() {
  return <Icon icon={BrainIcon} />
}

function SearchGlyph() {
  return <Icon icon={SearchIcon} />
}

function FileGlyph() {
  return <Icon icon={FileTextIcon} />
}

function FileSearchGlyph() {
  return <Icon icon={FileSearchIcon} />
}

function TerminalGlyph() {
  return <Icon icon={TerminalIcon} />
}

function SunGlyph() {
  return <Icon icon={SunIcon} />
}

function BookGlyph() {
  return <Icon icon={BookOpenIcon} />
}

function LinkGlyph() {
  return <Icon icon={LinkIcon} />
}

function GlobeGlyph() {
  return <Icon icon={GlobeIcon} />
}

/*
Adapted from shadcn/ui, https://github.com/shadcn-ui/ui
MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
