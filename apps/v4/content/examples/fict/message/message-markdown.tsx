import { Message, MessageHeader, MessageContent } from '@/components/ui/message'
import { Markdown } from '@/components/ui/markdown'

export default function MessageMarkdownExample() {
  return (
    <Message class="w-full max-w-md">
      <MessageContent>
        <MessageHeader>Assistant</MessageHeader>
        <Markdown value={'Your build passed. Run this command to preview it.\n\n~~~sh\npnpm preview\n~~~'} />
      </MessageContent>
    </Message>
  )
}
