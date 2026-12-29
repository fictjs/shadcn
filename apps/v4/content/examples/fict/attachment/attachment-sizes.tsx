import { Attachment, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle } from '@/components/ui/attachment'

export default function AttachmentSizesExample() {
  const sizes = ['default', 'sm', 'xs'] as const
  return (
    <div class="grid w-full max-w-sm gap-3">
      {sizes.map(size => (
        <Attachment key={size} size={size}>
          <AttachmentMedia>PDF</AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>Report.pdf</AttachmentTitle>
            <AttachmentDescription>{size} · 2.4 MB</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ))}
    </div>
  )
}
