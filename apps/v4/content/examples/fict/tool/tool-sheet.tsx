import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, getMessageText } from '@/lib/hooks/use-chat'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { CodeBlock, CodeBlockContent } from '@/components/ui/code-block'
import { Message, MessageContent, MessageGroup } from '@/components/ui/message'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Spinner } from '@/components/ui/spinner'
import { Trace, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace'
import { ChevronRightIcon, FileTextIcon } from '@/lib/example-icons'

const question = 'What is this package called?'
const script = createChat()
  .user(question)
  .assistant(({ writer }) => {
    writer
      .tool('readFile', { dynamic: true, input: { file: 'package.json' } })
      .sleep(450)
      .output('{ "name": "coast" }')
    writer.text('The package is called coast.')
  })

export default function ToolSheetExample() {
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
  function file() {
    const part = chat.lastMessage()?.parts.find(part => part.type === 'dynamic-tool')
    return part?.state === 'output-available' ? String(part.output) : ''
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
            {file() ? (
              <Sheet>
                <SheetTrigger asChild>
                  <button type="button" class="w-fit text-start hover:underline">
                    <TraceLine>
                      <TraceIcon>
                        <FileTextIcon />
                      </TraceIcon>
                      <TraceTitle>Read package.json</TraceTitle>
                      <TraceIcon>
                        <ChevronRightIcon class="rtl:-scale-x-100" />
                      </TraceIcon>
                    </TraceLine>
                  </button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>package.json</SheetTitle>
                    <SheetDescription>Contents read by the tool.</SheetDescription>
                  </SheetHeader>
                  <div class="grid gap-2 px-4 text-sm">
                    <CodeBlock size="sm">
                      <CodeBlockContent wrap>{file()}</CodeBlockContent>
                    </CodeBlock>
                  </div>
                </SheetContent>
              </Sheet>
            ) : (
              <TraceLine status="running">
                <Spinner /> Reading package.json
              </TraceLine>
            )}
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
