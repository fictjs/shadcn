import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Message, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader } from '@/components/ui/message'

export default function MessageDemo() {
  return (
    <MessageGroup class="w-full max-w-md">
      <Message>
        <MessageAvatar>AL</MessageAvatar>
        <MessageContent>
          <MessageHeader>Alex</MessageHeader>
          <Bubble variant="muted"><BubbleContent>What time works for the review?</BubbleContent></Bubble>
          <MessageFooter><time dateTime="09:15">9:15 AM</time></MessageFooter>
        </MessageContent>
      </Message>
      <Message align="end">
        <MessageContent>
          <Bubble align="end"><BubbleContent>I can join after lunch.</BubbleContent></Bubble>
          <MessageFooter>Delivered</MessageFooter>
        </MessageContent>
      </Message>
    </MessageGroup>
  )
}
