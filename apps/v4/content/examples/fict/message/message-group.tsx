import { Bubble, BubbleContent, BubbleGroup } from '@/components/ui/bubble'
import { Marker, MarkerContent } from '@/components/ui/marker'
import { Message, MessageAvatar, MessageContent, MessageGroup, MessageHeader } from '@/components/ui/message'

export default function MessageGroupExample() {
  return (
    <MessageGroup class="w-full max-w-md">
      <Message>
        <MessageAvatar>JW</MessageAvatar>
        <MessageContent>
          <MessageHeader>Jules</MessageHeader>
          <BubbleGroup>
            <Bubble variant="muted"><BubbleContent>I moved the meeting to Friday.</BubbleContent></Bubble>
            <Bubble variant="muted"><BubbleContent>Same time as last week.</BubbleContent></Bubble>
          </BubbleGroup>
        </MessageContent>
      </Message>
      <Marker variant="separator"><MarkerContent>Today</MarkerContent></Marker>
      <Message align="end">
        <MessageContent><Bubble><BubbleContent>Friday works for me.</BubbleContent></Bubble></MessageContent>
      </Message>
    </MessageGroup>
  )
}
