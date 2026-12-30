import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Marker, MarkerContent } from '@/components/ui/marker'
import { Message, MessageAvatar, MessageContent, MessageHeader } from '@/components/ui/message'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller'
import { RotateCwIcon } from '@/lib/example-icons'

const transcript = [
  'What is left for launch?',
  'The theme switcher and a keyboard review.',
  'Who can review the sidebar?',
  'Kai is available this morning.',
  'Can we keep the smaller icons?',
  'Yes. The hit targets are still large enough.',
  'How does the new form look?',
  'Labels and help text now fit on narrow screens.',
  'Did we fix the export?',
  'The CSV download has the right column names.',
  'Can I test the preview?',
  'Yes, the build is ready.',
]

export default function MessageScrollerGroupChatExample() {
  let turn = $state<'idle' | 'marker' | 'message'>('idle')
  const names = ['Avery', 'Kai', 'Quinn']
  return (
    <MessageScrollerProvider>
      <Card class="w-full max-w-md">
        <CardHeader>
          <CardTitle>Group chat</CardTitle>
          <CardDescription>Preview a new member joining and replying.</CardDescription>
          <CardAction>
            <Button
              size="icon-sm"
              variant="outline"
              aria-label="Reset conversation"
              onClick={() => {
                turn = 'idle'
              }}
              disabled={turn === 'idle'}
            >
              <RotateCwIcon />
            </Button>
          </CardAction>
        </CardHeader>
        <MessageScroller class="h-60 border-y">
          <MessageScrollerViewport style={{ height: '240px', overflowY: 'auto' }}>
            <MessageScrollerContent class="gap-2 p-3">
              {transcript.map((text, i) => (
                <MessageScrollerItem key={i} messageId={'post-' + i} scrollAnchor={i === 0 || i === 6}>
                  {i === 0 || i === 6 ? (
                    <Marker variant="separator">
                      <MarkerContent>{i === 0 ? 'Channel created' : 'Sam joined the channel'}</MarkerContent>
                    </Marker>
                  ) : null}
                  <Message>
                    <MessageAvatar>{names[i % names.length].slice(0, 1)}</MessageAvatar>
                    <MessageContent>
                      <MessageHeader>{names[i % names.length]}</MessageHeader>
                      <Bubble variant="muted">
                        <BubbleContent>{text}</BubbleContent>
                      </Bubble>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              ))}
              {turn !== 'idle' && (
                <MessageScrollerItem scrollAnchor messageId="rocky-joined">
                  <Marker variant="separator">
                    <MarkerContent>Rocky joined the channel</MarkerContent>
                  </Marker>
                </MessageScrollerItem>
              )}
              {turn === 'message' && (
                <MessageScrollerItem messageId="rocky-reply">
                  <Message>
                    <MessageAvatar>R</MessageAvatar>
                    <MessageContent>
                      <MessageHeader>Rocky</MessageHeader>
                      <Bubble variant="muted">
                        <BubbleContent>I can check the preview on mobile.</BubbleContent>
                      </Bubble>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              )}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton direction="start" />
          <MessageScrollerButton direction="end" />
        </MessageScroller>
        <div class="grid gap-2 px-4">
          <Button
            size="sm"
            variant="secondary"
            disabled={turn === 'message'}
            onClick={() => {
              turn = turn === 'idle' ? 'marker' : 'message'
            }}
          >
            {turn === 'idle' ? 'Add Rocky' : 'Send message as Rocky'}
          </Button>
          <p class="text-muted-foreground text-xs">A join marker anchors the new turn.</p>
        </div>
      </Card>
    </MessageScrollerProvider>
  )
}
