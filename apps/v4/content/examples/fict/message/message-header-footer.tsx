import { Badge } from '@/components/ui/badge'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Message, MessageContent, MessageFooter, MessageHeader } from '@/components/ui/message'

export default function MessageHeaderFooterExample() {
  return (
    <Message class="max-w-md">
      <MessageContent>
        <MessageHeader>Avery <Badge variant="outline">Staff</Badge></MessageHeader>
        <Bubble variant="muted"><BubbleContent>The new menu is live.</BubbleContent></Bubble>
        <MessageFooter><time dateTime="10:32">10:32 AM</time> · Edited</MessageFooter>
      </MessageContent>
    </Message>
  )
}
