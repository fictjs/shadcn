import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from '@/components/ui/attachment'
import { FileTextIcon } from '@/lib/example-icons'

export default function AttachmentSizesExample() {
  const sizes = ['default', 'sm', 'xs'] as const
  return (
    <div class="grid w-full max-w-sm gap-3">
      {sizes.map(size => (
        <Attachment key={size} size={size}>
          <AttachmentMedia>
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>
              {size === 'default' ? 'Default' : size === 'sm' ? 'Small' : 'Extra small'} attachment
            </AttachmentTitle>
            <AttachmentDescription>PDF · 2.4 MB</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ))}
    </div>
  )
}
