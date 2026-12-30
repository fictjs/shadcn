import { untrack } from 'fict'
import { createSignal } from 'fict/advanced'
import { createChat } from '@shadcn/helpers/ai-sdk'
import { useChat, type UIMessage } from '@/lib/hooks/use-chat'
import { Attachment, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle } from '@/components/ui/attachment'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'
import { Marker, MarkerContent } from '@/components/ui/marker'
import { Message, MessageAvatar, MessageContent, MessageHeader } from '@/components/ui/message'
import {
  MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem,
  MessageScrollerProvider, MessageScrollerViewport,
} from '@/components/ui/message-scroller'
import { Spinner } from '@/components/ui/spinner'
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceLine, TraceTitle } from '@/components/ui/trace'
import { DownloadIcon } from '@/lib/example-icons'

type Scenario = 'SimpleChat' | 'GroupChat' | 'ReasoningChat' | 'FilesChat'

// All four transports run locally. No API key, uploaded files or network requests.
function scriptFor(name: Scenario) {
  const script = createChat()
  switch (name) {
    case 'GroupChat':
      return script.user('Is everyone free for the picnic?').assistant('Yes! I can bring drinks.')
        .user('What about Saturday?').assistant('Saturday at noon works. Meet by the lake?')
    case 'ReasoningChat':
      return script.user('Why does the dashboard feel slow?').assistant(({ writer }) => {
        writer.reasoning('Compared the first paint with the request timeline. The cards move as data arrives.')
        writer.text('Reserve room for the charts and acknowledge filter changes immediately.')
      })
    case 'FilesChat':
      return script.user('Can you share the review notes?').assistant(({ writer }) => {
        writer.text('Here are the review notes and a task list.')
        writer.file({ filename: 'review.txt', mediaType: 'text/plain', url: 'data:text/plain,Keep%20the%20labels%20visible.' })
        writer.file({ filename: 'tasks.csv', mediaType: 'text/csv', url: 'data:text/csv,task%2Cstatus%0ALabels%2Cdone' })
      })
    case 'SimpleChat':
      return script.user('How do I center a box?').assistant('Use a grid container with place-items: center.')
        .user('And just horizontally?').assistant('Try margin-inline: auto on a box with a defined width.')
  }
}

function MessagePart(props: { part: UIMessage['parts'][number]; mine: boolean }) {
  const part = props.part
  switch (part.type) {
    case 'text':
      return (
        <Bubble variant={props.mine ? 'default' : 'muted'} align={props.mine ? 'end' : 'start'}>
          <BubbleContent class="whitespace-pre-wrap">{part.text}</BubbleContent>
        </Bubble>
      )
    case 'reasoning':
      return (
        <Trace>
          <TraceCollapsible>
            <TraceCollapsibleTrigger><TraceLine><TraceTitle>Analysis summary</TraceTitle></TraceLine></TraceCollapsibleTrigger>
            <TraceCollapsibleContent>{part.text}</TraceCollapsibleContent>
          </TraceCollapsible>
        </Trace>
      )
    case 'file':
      return (
        <Attachment size="sm">
          <AttachmentMedia><DownloadIcon class="size-4" /></AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>
              {/^data:text\/(plain|csv),/.test(part.url)
                ? <a download={part.filename} href={part.url}>{part.filename}</a>
                : part.filename}
            </AttachmentTitle>
            <AttachmentDescription>{part.mediaType}</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      )
    default:
      return null
  }
}

function Conversation(props: { name: Scenario; title: string }) {
  const script = untrack(() => scriptFor(props.name))
  const group = props.name === 'GroupChat'
  const initial = script.get(group ? 2 : 0)
  const chat = useChat({
    messages: initial,
    transport: script.transport({ delayMs: 24, fallback: 'This local demo is complete. Reset to start again.' }),
  })
  const draft = createSignal('')
  const joined = createSignal(true)
  const busy = () => chat.status() === 'submitted' || chat.status() === 'streaming'
  const prompt = () => script.next(chat.messages())?.parts.find(part => part.type === 'text')?.text
  function send() {
    const text = draft().trim() || prompt()
    if (!text || busy() || !joined()) return
    draft('')
    void chat.sendMessage({ text })
  }
  function reset() {
    chat.clearError()
    chat.setMessages(initial)
    draft('')
    joined(true)
  }
  function author(message: UIMessage, index: number) {
    if (message.role === 'user') return group && index === 0 ? 'Iris' : 'You'
    return group ? 'Sam' : 'Assistant'
  }
  return (
    <Card data-preview={props.name} class="min-w-0 gap-3">
      <CardHeader class="flex items-center justify-between gap-2">
        <CardTitle class="text-base">{props.title}</CardTitle>
        <Button size="sm" variant="ghost" disabled={busy()} onClick={reset}>Reset</Button>
      </CardHeader>
      <CardContent class="grid min-w-0 gap-3 pb-5 text-sm">
        <MessageScrollerProvider autoScroll>
          <MessageScroller class="h-72 min-w-0">
            <MessageScrollerViewport role="log" aria-label={props.title}>
              <MessageScrollerContent class="gap-3 px-1 py-3">
                {group && <Marker variant="separator"><MarkerContent>{joined() ? 'You joined the group' : 'You left the group'}</MarkerContent></Marker>}
                {!chat.messages().length && <p class="my-auto text-center text-muted-foreground">Send the suggested prompt or write your own.</p>}
                {chat.messages().map((message, index) => {
                  const name = author(message, index)
                  const mine = name === 'You'
                  return (
                    <MessageScrollerItem key={message.id} messageId={message.id} scrollAnchor={mine}>
                      <Message align={mine ? 'end' : 'start'}>
                        {group && <MessageAvatar>{name[0]}</MessageAvatar>}
                        <MessageContent>
                          <MessageHeader class="text-xs text-muted-foreground">{name}</MessageHeader>
                          {message.parts.map((part, i) => (
                            <MessagePart key={i} part={part} mine={mine} />
                          ))}
                        </MessageContent>
                      </Message>
                    </MessageScrollerItem>
                  )
                })}
                {busy() && <Spinner size="sm" aria-label="Receiving reply" />}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>
        {chat.error() && <p role="alert">{chat.error()?.message}</p>}
        <form onSubmit={event => { event.preventDefault(); send() }}>
          <InputGroup>
            <InputGroupTextarea aria-label={'Message in ' + props.title} rows={2} disabled={!joined()}
              placeholder={prompt() ?? 'Send a message'} value={draft()} onInput={event => draft(event.currentTarget.value)}
              onKeyDown={event => {
                if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
                event.preventDefault()
                send()
              }} />
            <InputGroupAddon align="block-end" class="justify-between">
              {group ? (
                <InputGroupButton disabled={busy()} onClick={() => joined(!joined())}>{joined() ? 'Leave group' : 'Rejoin'}</InputGroupButton>
              ) : <span class="text-xs">Local demo</span>}
              {busy() ? (
                <InputGroupButton variant="outline" onClick={() => { void chat.stop() }}>Stop</InputGroupButton>
              ) : (
                <InputGroupButton type="submit" variant="default" disabled={!joined() || (!draft().trim() && !prompt())}>Send</InputGroupButton>
              )}
            </InputGroupAddon>
          </InputGroup>
        </form>
      </CardContent>
    </Card>
  )
}

export function Preview03Block() {
  return (
    <div data-slot="capture-target" class="grid gap-4 bg-muted p-4 md:grid-cols-2 2xl:grid-cols-4 dark:bg-background">
      <Conversation name="SimpleChat" title="Ask a question" />
      <Conversation name="GroupChat" title="Weekend plans" />
      <Conversation name="ReasoningChat" title="Performance review" />
      <Conversation name="FilesChat" title="Share files" />
    </div>
  )
}
