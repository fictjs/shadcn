import { Attachment, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle, AttachmentTrigger } from '@/components/ui/attachment'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Message, MessageAvatar, MessageContent, MessageHeader } from '@/components/ui/message'

export default function MessageAttachmentExample() {
  const file = 'data:text/plain;charset=utf-8,' + encodeURIComponent('Release notes\nUpdated the mobile menu.')
  return (
    <Message class="max-w-sm">
      <MessageAvatar>TK</MessageAvatar>
      <MessageContent>
        <MessageHeader>Taylor</MessageHeader>
        <Bubble variant="outline"><BubbleContent>Here are the release notes.</BubbleContent></Bubble>
        <Attachment size="sm">
          <AttachmentMedia>TXT</AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>Release notes.txt</AttachmentTitle>
            <AttachmentDescription>Download text file</AttachmentDescription>
          </AttachmentContent>
          <AttachmentTrigger asChild>
            <a href={file} download="release-notes.txt" aria-label="Download release notes" />
          </AttachmentTrigger>
        </Attachment>
      </MessageContent>
    </Message>
  )
}
