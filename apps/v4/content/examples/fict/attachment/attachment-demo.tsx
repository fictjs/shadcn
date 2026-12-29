import { $state } from 'fict'
import { Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentGroup, AttachmentMedia, AttachmentTitle, AttachmentTrigger } from '@/components/ui/attachment'

export default function AttachmentDemo() {
  let removed = $state(false)
  let details = $state(false)
  return (
    <AttachmentGroup>
      {removed ? (
        <button type="button" onClick={() => { removed = false }}>Restore file</button>
      ) : (
        <Attachment>
          <AttachmentMedia>PDF</AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>Launch notes.pdf</AttachmentTitle>
            <AttachmentDescription>{details ? "Updated today · 4 pages" : "1.2 MB"}</AttachmentDescription>
          </AttachmentContent>
          <AttachmentTrigger aria-label="File details" aria-pressed={details} onClick={() => { details = !details }} />
          <AttachmentActions>
            <AttachmentAction aria-label="Remove file" onClick={() => { removed = true }}>×</AttachmentAction>
          </AttachmentActions>
        </Attachment>
      )}
    </AttachmentGroup>
  )
}
