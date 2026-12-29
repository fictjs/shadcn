import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Message, MessageAvatar, MessageContent, MessageGroup } from '@/components/ui/message'

export default function MessageAvatarExample() {
  return (
    <MessageGroup class="w-full max-w-md">
      <Message>
        <MessageAvatar><Avatar><AvatarFallback>KM</AvatarFallback></Avatar></MessageAvatar>
        <MessageContent>
          <Bubble variant="muted"><BubbleContent>I'm reviewing the release now.</BubbleContent></Bubble>
        </MessageContent>
      </Message>
      <Message align="end">
        <MessageAvatar><Avatar><AvatarFallback>JC</AvatarFallback></Avatar></MessageAvatar>
        <MessageContent>
          <Bubble align="end"><BubbleContent>Thanks for taking a look.</BubbleContent></Bubble>
        </MessageContent>
      </Message>
    </MessageGroup>
  )
}
