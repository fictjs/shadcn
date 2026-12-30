import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from '@/components/ui/attachment'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Message, MessageAvatar, MessageContent, MessageGroup, MessageHeader } from '@/components/ui/message'
import { DownloadIcon, FileTextIcon } from '@/lib/example-icons'

function landscape(sky: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160">
    <rect width="240" height="160" fill="${sky}"/>
    <circle cx="165" cy="58" r="31" fill="#fff7ed"/>
    <path d="M0 144L70 48L150 120L185 88L240 136V160H0Z" fill="#334155"/>
  </svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}

export default function MessageAttachmentExample() {
  const file =
    'data:text/plain;charset=utf-8,' +
    encodeURIComponent('Release notes\nUpdated the mobile menu. Added the new sunrise illustration.')
  return (
    <MessageGroup class="w-full max-w-sm">
      <Message align="end">
        <MessageContent>
          <Attachment orientation="vertical">
            <AttachmentMedia variant="image" class="h-24 w-36">
              <img src={landscape('#fecaca')} alt="A sunrise over the hills" />
            </AttachmentMedia>
          </Attachment>
          <Bubble align="end" variant="muted">
            <BubbleContent>Is the new illustration in the release notes?</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageAvatar>TK</MessageAvatar>
        <MessageContent>
          <MessageHeader>Taylor</MessageHeader>
          <Bubble variant="outline">
            <BubbleContent>Here are the release notes.</BubbleContent>
          </Bubble>
          <Attachment size="sm">
            <AttachmentMedia>
              <FileTextIcon />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>Release notes.txt</AttachmentTitle>
              <AttachmentDescription>Download text file</AttachmentDescription>
            </AttachmentContent>
            <DownloadIcon class="size-4" />
            <AttachmentTrigger asChild>
              <a href={file} download="release-notes.txt" aria-label="Download release notes" />
            </AttachmentTrigger>
          </Attachment>
        </MessageContent>
      </Message>
      <Message align="end">
        <MessageContent>
          <Bubble align="end" variant="muted">
            <BubbleContent>Thanks, looks good.</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
    </MessageGroup>
  )
}
