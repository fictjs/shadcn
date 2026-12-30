import {
  ChevronDown as ChevronDownIcon,
  Download as DownloadIcon,
  FileCode as FileCodeIcon,
  Terminal as TerminalIcon,
  WrapText as WrapTextIcon,
} from 'lucide'
import { Icon } from '@/components/ui/icon'
import { $state, onDestroy } from 'fict'
import { useId } from '@fictjs/id'
import { Markdown } from '@/components/ui/markdown'

import { Example, ExampleWrapper } from '@/components/ui/example'
import { useHighlightedCode } from '@/lib/hooks/use-highlighted-code'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from '@/components/ui/code-block'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Message, MessageContent } from '@/components/ui/message'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace'

const build = `$ pnpm build
> vite build

Building for production…
✓ 73 modules transformed.
dist/index.html                0.53 kB
dist/assets/index.css         18.02 kB
dist/assets/index.js          48.30 kB
✓ built in 1.2s`

const install = `$ pnpm add ai zod
Progress: resolved 412, reused 398, downloaded 14, added 14, done
dependencies:
+ ai 7.1.22
+ zod 4.1.12
Done in 2.8s`

const error = `TypeError: Cannot read properties of undefined (reading 'map')
    at MessageList (components/message-list.tsx:18:22)
    at Conversation (components/chat.tsx:44:14)`

const source = `import { streamText } from "ai"

export async function POST(request: Request) {
  const { messages } = await request.json()

  const result = streamText({
    model: "anthropic/claude-sonnet-4.5",
    messages,
  })

  return result.toUIMessageStreamResponse()
}`

const chat = `import { $state } from "fict"
import { useChat, getMessageText } from "@/lib/hooks/use-chat"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function Chat() {
  let input = $state("")
  const chat = useChat()
  const busy = () => chat.status() === "submitted" || chat.status() === "streaming"

  function send(event: SubmitEvent) {
    event.preventDefault()
    if (!input.trim() || busy()) return
    void chat.sendMessage({ text: input })
    input = ""
  }

  return (
    <div class="flex flex-col gap-4">
      {chat.messages().map(message => (
        <p key={message.id}>{getMessageText(message)}</p>
      ))}
      <form onSubmit={send}>
        <Input
          aria-label="Message"
          value={input}
          onInput={event => { input = event.currentTarget.value }}
        />
        <Button type="submit" disabled={busy()}>Send</Button>
      </form>
    </div>
  )
}`

const diff = [
  { variant: 'default', text: 'export function Greeting({ name }: Props) {' },
  { variant: 'removed', text: '  return <p>Hello, {name}</p>' },
  {
    variant: 'added',
    text: '  return <p class="text-sm">Hello, {name}!</p>',
  },
  { variant: 'default', text: '}' },
] as const

const log = Array.from(
  { length: 40 },
  (_, index) => `[${String(index + 1).padStart(2, '0')}] GET /api/chat 200 in ${12 + ((index * 7) % 40)}ms`,
).join('\n')

export default function CodeBlockExample() {
  return (
    <ExampleWrapper class="md:grid-cols-1">
      <CodeBlockPlain />
      <CodeBlockWrap />
      <CodeBlockLineNumbers />
      <CodeBlockWithHeader />
      <CodeBlockWithActions />
      <CodeBlockDestructive />
      <CodeBlockDiff />
      <CodeBlockHighlightedLines />
      <CodeBlockHeight />
      <CodeBlockShowMore />
      <CodeBlockShowMoreScroll />
      <CodeBlockHighlighted />
      <CodeBlockEmpty />
      <CodeBlockSmall />
      <CodeBlockSmallDestructive />
      <CodeBlockTrace />
      <CodeBlockTypeset />
      <CodeBlockWrapLineNumbers />
      <CodeBlockStartLine />
      <CodeBlockDiffWrap />
      <CodeBlockHeaderEdges />
      <CodeBlockSmallest />
      <CodeBlockSmallCombinations />
      <CodeBlockStreamed />
      <CodeBlockMarkdown />
      <CodeBlockLanguages />
      <CodeBlockInCard />
      <CodeBlockInMessage />
      <CodeBlockTabs />
      <CodeBlockRtl />
    </ExampleWrapper>
  )
}

function CodeBlockPlain() {
  return (
    <Example title="Plain">
      <CodeBlock>
        <CodeBlockContent>{build}</CodeBlockContent>
      </CodeBlock>
    </Example>
  )
}

function CodeBlockWrap() {
  return (
    <Example title="Wrap">
      <CodeBlock>
        <CodeBlockContent wrap>{error}</CodeBlockContent>
      </CodeBlock>
    </Example>
  )
}

function CodeBlockLineNumbers() {
  const lines = useHighlightedCode(source, 'ts')

  return (
    <Example title="Line Numbers">
      <CodeBlock>
        <CodeBlockContent lineNumbers>
          {lines().map((line, index) => (
            <CodeBlockLine key={index}>{line}</CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </Example>
  )
}

function CodeBlockWithHeader() {
  return (
    <Example title="Header">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>
            <Icon icon={TerminalIcon} />
            Terminal
          </CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={install} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent>{install}</CodeBlockContent>
      </CodeBlock>
    </Example>
  )
}

function CodeBlockDestructive() {
  return (
    <Example title="Destructive">
      <CodeBlock variant="destructive">
        <CodeBlockHeader>
          <CodeBlockTitle>Error</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={error} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent wrap>{error}</CodeBlockContent>
      </CodeBlock>
    </Example>
  )
}

function CodeBlockDiff() {
  const lines = useHighlightedCode(diff.map((line) => line.text).join('\n'), 'tsx')

  return (
    <Example title="Diff">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>components/greeting.tsx</CodeBlockTitle>
        </CodeBlockHeader>
        <CodeBlockContent lineNumbers>
          {lines().map((line, index) => (
            <CodeBlockLine key={index} variant={diff[index]?.variant}>
              {line}
            </CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </Example>
  )
}

function CodeBlockHighlightedLines() {
  const lines = useHighlightedCode(source, 'ts')

  return (
    <Example title="Highlighted Lines">
      <CodeBlock>
        <CodeBlockContent lineNumbers>
          {lines().map((line, index) => (
            <CodeBlockLine key={index} variant={index >= 5 && index <= 8 ? 'highlighted' : 'default'}>
              {line}
            </CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </Example>
  )
}

function CodeBlockHeight() {
  return (
    <Example title="Height">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>Logs</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={log} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent class="max-h-48 scroll-fade-y">{log}</CodeBlockContent>
      </CodeBlock>
    </Example>
  )
}

function CodeBlockHighlighted() {
  const lines = useHighlightedCode(source, 'ts')

  return (
    <Example title="Syntax Highlighting">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>
            <Icon icon={FileCodeIcon} />
            app/api/chat/route.ts
          </CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={source} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent lineNumbers>
          {lines().map((line, index) => (
            <CodeBlockLine key={index}>{line}</CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </Example>
  )
}

function CodeBlockEmpty() {
  return (
    <Example title="Empty">
      <CodeBlock>
        <CodeBlockContent>{''}</CodeBlockContent>
      </CodeBlock>
    </Example>
  )
}

function CodeBlockSmall() {
  return (
    <Example title="Small">
      <CodeBlock size="sm">
        <CodeBlockHeader>
          <CodeBlockTitle>
            <Icon icon={TerminalIcon} />
            pnpm add ai zod
          </CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={install} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent wrap>{install}</CodeBlockContent>
      </CodeBlock>
    </Example>
  )
}

function CodeBlockSmallDestructive() {
  return (
    <Example title="Small Destructive">
      <CodeBlock size="sm" variant="destructive">
        <CodeBlockContent wrap>{error}</CodeBlockContent>
      </CodeBlock>
    </Example>
  )
}

function CodeBlockTrace() {
  return (
    <Example title="Trace">
      <Trace>
        <TraceCollapsible defaultOpen>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceIcon>
                <Icon icon={TerminalIcon} />
              </TraceIcon>
              <TraceTitle>Ran pnpm add ai zod</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <CodeBlock size="sm">
              <CodeBlockContent wrap class="max-h-64">
                {install}
              </CodeBlockContent>
            </CodeBlock>
          </TraceCollapsibleContent>
        </TraceCollapsible>
        <TraceCollapsible defaultOpen>
          <TraceCollapsibleTrigger>
            <TraceLine status="error">
              <TraceIcon>
                <Icon icon={TerminalIcon} />
              </TraceIcon>
              <TraceTitle>Failed to run pnpm dev</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <CodeBlock size="sm" variant="destructive">
              <CodeBlockContent wrap class="max-h-64">
                {error}
              </CodeBlockContent>
            </CodeBlock>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
    </Example>
  )
}

function CodeBlockTypeset() {
  const lines = useHighlightedCode(source, 'ts')
  const command = useHighlightedCode('pnpm add ai zod', 'bash')

  return (
    <Example title="Typeset">
      <div class="typeset max-w-2xl">
        <h3>Stream a response</h3>
        <p>
          Create a route handler that calls <code>streamText</code> and returns the stream to the client. The{' '}
          <code>useChat</code> hook reads it on the other side.
        </p>
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>
              <Icon icon={FileCodeIcon} />
              app/api/chat/route.ts
            </CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton value={source} />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent lineNumbers>
            {lines().map((line, index) => (
              <CodeBlockLine key={index}>{line}</CodeBlockLine>
            ))}
          </CodeBlockContent>
        </CodeBlock>
        <p>Then install the packages the route uses.</p>
        <CodeBlock>
          <CodeBlockContent>
            {command().map((line, index) => (
              <CodeBlockLine key={index}>{line}</CodeBlockLine>
            ))}
          </CodeBlockContent>
        </CodeBlock>
        <p>The model streams text parts as they arrive, so the answer renders while it is written.</p>
      </div>
    </Example>
  )
}

function CodeBlockWithActions() {
  let wrap = $state(false)
  function setWrap(value: typeof wrap) {
    wrap = value
  }
  const lines = useHighlightedCode(source, 'ts')

  return (
    <Example title="Actions">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>app/api/chat/route.ts</CodeBlockTitle>
          <CodeBlockActions>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Wrap lines"
              aria-pressed={wrap}
              class="aria-pressed:text-foreground"
              onClick={() => setWrap(!wrap)}
            >
              <Icon icon={WrapTextIcon} />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Download"
              onClick={() => download(source, 'route.ts')}
            >
              <Icon icon={DownloadIcon} />
            </Button>
            <CodeBlockCopyButton value={source} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent wrap={wrap} lineNumbers>
          {lines().map((line, index) => (
            <CodeBlockLine key={index}>{line}</CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </Example>
  )
}

function download(code: string, filename: string) {
  const url = URL.createObjectURL(new Blob([code], { type: 'text/plain' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

function CodeBlockShowMore() {
  let expanded = $state(false)
  function setExpanded(value: typeof expanded) {
    expanded = value
  }
  const lines = useHighlightedCode(chat, 'tsx')
  const id = useId()()

  return (
    <Example title="Show More">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>components/chat.tsx</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={chat} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent
          id={id}
          lineNumbers
          class={expanded ? undefined : 'max-h-64 scroll-fade-y overflow-y-hidden'}
        >
          {lines().map((line, index) => (
            <CodeBlockLine key={index}>{line}</CodeBlockLine>
          ))}
        </CodeBlockContent>
        <CodeBlockFooter class="justify-center">
          <Button
            variant="ghost"
            size="xs"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={() => setExpanded(!expanded)}
          >
            <Icon
              icon={ChevronDownIcon}
              class="transition-transform in-aria-expanded:rotate-180 aria-expanded:rotate-180"
            />
            {expanded ? 'Show less' : 'Show more'}
          </Button>
        </CodeBlockFooter>
      </CodeBlock>
    </Example>
  )
}

function CodeBlockShowMoreScroll() {
  let expanded = $state(false)
  function setExpanded(value: typeof expanded) {
    expanded = value
  }
  const lines = useHighlightedCode(chat, 'tsx')
  const id = useId()()

  return (
    <Example title="Show More with Max Height">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>components/chat.tsx</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={chat} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent
          id={id}
          lineNumbers
          class={expanded ? 'max-h-96 scroll-fade-y' : 'max-h-64 scroll-fade-y overflow-y-hidden'}
        >
          {lines().map((line, index) => (
            <CodeBlockLine key={index}>{line}</CodeBlockLine>
          ))}
        </CodeBlockContent>
        <CodeBlockFooter class="justify-center">
          <Button
            variant="ghost"
            size="xs"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={() => setExpanded(!expanded)}
          >
            <Icon
              icon={ChevronDownIcon}
              class="transition-transform in-aria-expanded:rotate-180 aria-expanded:rotate-180"
            />
            {expanded ? 'Show less' : 'Show more'}
          </Button>
        </CodeBlockFooter>
      </CodeBlock>
    </Example>
  )
}

const middle = `  if (!session) {
    redirect("/login")
  }

  const projects = await db.project.findMany({
    where: { ownerId: session.user.id },
    orderBy: { updatedAt: "desc" },
  })

  return <ProjectList projects={projects} />
}`

const longDiff = [
  { variant: 'default', text: 'export async function GET(request: Request) {' },
  {
    variant: 'removed',
    text: '  const { searchParams } = new URL(request.url, "http://localhost:3000/api/projects?include=owner,members")',
  },
  {
    variant: 'added',
    text: '  const { searchParams } = new URL(request.url, process.env.APP_URL ?? request.headers.get("origin") ?? undefined)',
  },
  {
    variant: 'added',
    text: '  const include = searchParams.get("include")?.split(",") ?? []',
  },
  {
    variant: 'default',
    text: '  return Response.json(await getProjects({ include }))',
  },
  { variant: 'default', text: '}' },
] as const

const samples = [
  {
    language: 'json',
    title: 'package.json',
    code: `{
  "name": "acme-chat",
  "scripts": { "dev": "vite" },
  "dependencies": { "ai": "^7.1.22", "zod": "^4.1.12" }
}`,
  },
  {
    language: 'css',
    title: 'app/globals.css',
    code: `@import "tailwindcss";

:root {
  --radius: 0.625rem;
}`,
  },
  {
    language: 'python',
    title: 'main.py',
    code: `def greet(name: str) -> str:
    return f"Hello, {name}!"`,
  },
  {
    language: 'text',
    title: 'notes.txt',
    code: 'An unknown language renders as plain lines.',
  },
]

const ansi = `$ pnpm test
\x1b[32m✓\x1b[39m src/format.test.ts \x1b[2m(4 tests)\x1b[22m
\x1b[31m✗\x1b[39m src/stream.test.ts \x1b[2m(3 tests | 1 failed)\x1b[22m

Tests  \x1b[31m1 failed\x1b[39m | \x1b[32m6 passed\x1b[39m (7)`

const answer = `Delay the search until typing pauses.

\`\`\`tsx
import { $state, createEffect } from 'fict'

export function useDebounce<T>(read: () => T, delay = 300) {
  let debounced = $state(read())
  createEffect(() => {
    const value = read()
    const timer = setTimeout(() => { debounced = value }, delay)
    return () => clearTimeout(timer)
  })
  return () => debounced
}
\`\`\`

Pass a getter so changes update the timer.

\`\`\`tsx
const search = useDebounce(() => query, 300)
\`\`\``

const files = [
  { id: 'route', title: 'app/api/chat/route.ts', language: 'ts', code: source },
  { id: 'chat', title: 'components/chat.tsx', language: 'tsx', code: chat },
  {
    id: 'env',
    title: '.env.local',
    language: 'bash',
    code: 'AI_GATEWAY_API_KEY=your-api-key',
  },
]

function Highlighted({
  code,
  language,
  ...props
}: Parameters<typeof CodeBlockContent>[0] & {
  code: string
  language: string
}) {
  const lines = useHighlightedCode(() => code, () => language)

  return (
    <CodeBlockContent {...props}>
      {lines().map((line, index) => (
        <CodeBlockLine key={index}>{line}</CodeBlockLine>
      ))}
    </CodeBlockContent>
  )
}

function CodeBlockWrapLineNumbers() {
  return (
    <Example title="Wrap and Line Numbers">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>components/chat.tsx</CodeBlockTitle>
        </CodeBlockHeader>
        <Highlighted code={chat} language="tsx" wrap lineNumbers />
      </CodeBlock>
    </Example>
  )
}

function CodeBlockStartLine() {
  return (
    <Example title="Start Line">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>app/dashboard/page.tsx</CodeBlockTitle>
        </CodeBlockHeader>
        <Highlighted code={middle} language="tsx" lineNumbers startLine={995} />
      </CodeBlock>
    </Example>
  )
}

function CodeBlockDiffWrap() {
  const lines = useHighlightedCode(longDiff.map((line) => line.text).join('\n'), 'ts')

  return (
    <Example title="Diff, Wrap and Highlighting">
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>app/api/projects/route.ts</CodeBlockTitle>
        </CodeBlockHeader>
        <CodeBlockContent wrap lineNumbers startLine={12}>
          {lines().map((line, index) => (
            <CodeBlockLine key={index} variant={longDiff[index]?.variant}>
              {line}
            </CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </Example>
  )
}

function CodeBlockHeaderEdges() {
  return (
    <Example title="Header Edges">
      <div class="flex flex-col gap-4">
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>Title only</CodeBlockTitle>
          </CodeBlockHeader>
          <CodeBlockContent>{'console.log("title, no actions")'}</CodeBlockContent>
        </CodeBlock>
        <CodeBlock>
          <CodeBlockActions>
            <CodeBlockCopyButton value={install} />
          </CodeBlockActions>
          <CodeBlockContent>{install}</CodeBlockContent>
        </CodeBlock>
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>
              <Icon icon={FileCodeIcon} />
              apps/web/app/(dashboard)/settings/organizations/[organizationId]/members/invitations/page.tsx
            </CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton value={source} />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent>{'export default function Page() {}'}</CodeBlockContent>
        </CodeBlock>
      </div>
    </Example>
  )
}

function CodeBlockSmallest() {
  return (
    <Example title="Single Line and Empty">
      <div class="flex flex-col gap-4">
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>Install</CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton value="pnpm dlx @fictjs/shadcn@latest add code-block" />
            </CodeBlockActions>
          </CodeBlockHeader>
          <Highlighted code="pnpm dlx @fictjs/shadcn@latest add code-block" language="bash" />
        </CodeBlock>
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>output.log</CodeBlockTitle>
          </CodeBlockHeader>
          <CodeBlockContent>{''}</CodeBlockContent>
        </CodeBlock>
        <CodeBlock>
          <Highlighted code="pnpm dev" language="bash" />
        </CodeBlock>
      </div>
    </Example>
  )
}

function CodeBlockSmallCombinations() {
  const lines = useHighlightedCode(diff.map((line) => line.text).join('\n'), 'tsx')

  return (
    <Example title="Small Combinations">
      <div class="flex flex-col gap-4">
        <CodeBlock size="sm">
          <CodeBlockHeader>
            <CodeBlockTitle>components/greeting.tsx</CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton value={source} />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent lineNumbers>
            {lines().map((line, index) => (
              <CodeBlockLine key={index} variant={diff[index]?.variant}>
                {line}
              </CodeBlockLine>
            ))}
          </CodeBlockContent>
        </CodeBlock>
        <CodeBlock size="sm">
          <Highlighted code={source} language="ts" lineNumbers startLine={995} />
        </CodeBlock>
      </div>
    </Example>
  )
}

const streamed: {
  title?: string
  language: string
  code: string
  lineNumbers?: boolean
  highlight?: number[]
  diff?: boolean
}[] = [
  {
    title: 'app/api/chat/route.ts',
    language: 'ts',
    lineNumbers: true,
    highlight: [5, 6, 7, 8],
    code: source,
  },
  { language: 'bash', code: 'pnpm dlx @fictjs/shadcn@latest add code-block' },
  {
    title: 'components/search.tsx',
    language: 'tsx',
    lineNumbers: true,
    diff: true,
    code: ` export function Search() {
   let query = $state("")
-  const results = useSearch(() => query)
+  const debounced = useDebounce(() => query, 300)
+  const results = useSearch(debounced)

   return <SearchResults results={results} />
 }`,
  },
]

const offsets = streamed.map((_, index) =>
  streamed.slice(0, index).reduce((total, block) => total + block.code.length, 0),
)
const streamedLength = streamed.reduce((sum, block) => sum + block.code.length, 0)

function StreamedBlock({ block, code }: { block: (typeof streamed)[number]; code: string }) {
  const rows = code.split('\n')
  const text = block.diff ? rows.map((row) => row.slice(1)).join('\n') : code
  const lines = useHighlightedCode(() => text, () => block.language)

  return (
    <CodeBlock>
      {block.title && (
        <CodeBlockHeader>
          <CodeBlockTitle>{block.title}</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={text} disabled={code.length < block.code.length} />
          </CodeBlockActions>
        </CodeBlockHeader>
      )}
      <CodeBlockContent lineNumbers={block.lineNumbers}>
        {lines().map((line, index) => (
          <CodeBlockLine
            key={index}
            variant={
              block.diff
                ? rows[index]?.startsWith('+')
                  ? 'added'
                  : rows[index]?.startsWith('-')
                    ? 'removed'
                    : 'default'
                : block.highlight?.includes(index)
                  ? 'highlighted'
                  : 'default'
            }
          >
            {line}
          </CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}

function useStream(length: number) {
  let cursor = $state(length)
  let timer: ReturnType<typeof setInterval> | undefined
  function replay() {
    clearInterval(timer)
    cursor = 0
    timer = setInterval(() => {
      cursor = Math.min(length, cursor + 6)
      if (cursor === length) clearInterval(timer)
    }, 24)
  }
  onDestroy(() => clearInterval(timer))
  return { position: () => cursor, replay }
}

function CodeBlockStreamed() {
  const stream = useStream(streamedLength)

  return (
    <Example title="Streaming">
      <div class="flex flex-col gap-4">
        {streamed.map(
          (block, index) =>
            stream.position() > offsets[index] && (
              <StreamedBlock
                key={block.code}
                block={block}
                code={block.code.slice(0, stream.position() - offsets[index])}
              />
            ),
        )}
        <Button
          variant="outline"
          size="sm"
          class="self-start"
          disabled={stream.position() < streamedLength}
          onClick={stream.replay}
        >
          Replay
        </Button>
      </div>
    </Example>
  )
}

function CodeBlockMarkdown() {
  const stream = useStream(answer.length)

  return (
    <Example title="Markdown">
      <div class="flex flex-col gap-4 text-sm">
        <Markdown value={answer.slice(0, stream.position())} mode={stream.position() < answer.length ? 'streaming' : 'static'} />
        <Button
          variant="outline"
          size="sm"
          class="self-start"
          disabled={stream.position() < answer.length}
          onClick={stream.replay}
        >
          Replay
        </Button>
      </div>
    </Example>
  )
}

function CodeBlockLanguages() {
  const lines = useHighlightedCode(ansi, 'ansi')

  return (
    <Example title="Languages">
      <div class="flex flex-col gap-4">
        {samples.map((sample) => (
          <CodeBlock key={sample.language}>
            <CodeBlockHeader>
              <CodeBlockTitle>{sample.title}</CodeBlockTitle>
            </CodeBlockHeader>
            <Highlighted code={sample.code} language={sample.language} />
          </CodeBlock>
        ))}
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>ANSI</CodeBlockTitle>
          </CodeBlockHeader>
          <CodeBlockContent wrap>
            {lines().map((line, index) => (
              <CodeBlockLine key={index}>{line}</CodeBlockLine>
            ))}
          </CodeBlockContent>
        </CodeBlock>
      </div>
    </Example>
  )
}

function CodeBlockInCard() {
  return (
    <Example title="Card and Dialog">
      <div class="flex flex-col items-start gap-4">
        <Card class="w-full">
          <CardHeader>
            <CardTitle>Install the AI SDK</CardTitle>
            <CardDescription>Add the packages to your project.</CardDescription>
          </CardHeader>
          <CardContent>
            <CodeBlock>
              <CodeBlockHeader>
                <CodeBlockTitle>Terminal</CodeBlockTitle>
                <CodeBlockActions>
                  <CodeBlockCopyButton value="pnpm add ai zod" />
                </CodeBlockActions>
              </CodeBlockHeader>
              <Highlighted code="pnpm add ai zod" language="bash" />
            </CodeBlock>
          </CardContent>
        </Card>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">View route</Button>
          </DialogTrigger>
          <DialogContent class="sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>app/api/chat/route.ts</DialogTitle>
              <DialogDescription>The route that streams the answer.</DialogDescription>
            </DialogHeader>
            <CodeBlock>
              <Highlighted code={source} language="ts" lineNumbers />
            </CodeBlock>
          </DialogContent>
        </Dialog>
      </div>
    </Example>
  )
}

function CodeBlockInMessage() {
  return (
    <Example title="Chat Answer">
      <div class="flex flex-col gap-4 text-sm">
        <Message align="end">
          <MessageContent>
            <Bubble>
              <BubbleContent>How do I stream a response?</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
        <Message>
          <MessageContent class="gap-3">
            <p>Create a route handler that returns the stream:</p>
            <CodeBlock>
              <CodeBlockHeader>
                <CodeBlockTitle>app/api/chat/route.ts</CodeBlockTitle>
                <CodeBlockActions>
                  <CodeBlockCopyButton value={source} />
                </CodeBlockActions>
              </CodeBlockHeader>
              <Highlighted code={source} language="ts" />
            </CodeBlock>
            <p>The client reads it with useChat.</p>
          </MessageContent>
        </Message>
      </div>
    </Example>
  )
}

function CodeBlockTabs() {
  return (
    <Example title="Tabs">
      <Tabs defaultValue="route">
        <TabsList class="max-w-full max-sm:h-auto max-sm:flex-wrap max-sm:gap-y-1">
          {files.map((file) => (
            <TabsTrigger key={file.id} value={file.id}>
              {file.title.split('/').at(-1)}
            </TabsTrigger>
          ))}
        </TabsList>
        {files.map((file) => (
          <TabsContent key={file.id} value={file.id}>
            <CodeBlock>
              <CodeBlockHeader>
                <CodeBlockTitle>{file.title}</CodeBlockTitle>
                <CodeBlockActions>
                  <CodeBlockCopyButton value={file.code} />
                </CodeBlockActions>
              </CodeBlockHeader>
              <Highlighted code={file.code} language={file.language} lineNumbers />
            </CodeBlock>
          </TabsContent>
        ))}
      </Tabs>
    </Example>
  )
}

function CodeBlockRtl() {
  return (
    <Example title="RTL">
      <div dir="rtl" class="flex flex-col gap-3 text-sm">
        <p>أنشئ ملف المسار وأعد البث إلى العميل.</p>
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>app/api/chat/route.ts</CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton value={source} />
            </CodeBlockActions>
          </CodeBlockHeader>
          <Highlighted code={source} language="ts" lineNumbers />
        </CodeBlock>
      </div>
    </Example>
  )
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
