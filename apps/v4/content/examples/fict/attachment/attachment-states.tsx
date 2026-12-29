import { $state } from 'fict'
import { Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle } from '@/components/ui/attachment'
import { Spinner } from '@/components/ui/spinner'

export default function AttachmentStatesExample() {
  let retried = $state(false)
  const states = [
    ['idle', 'Ready to upload'], ['uploading', 'Uploading 60%'], ['processing', 'Checking file'],
    ['error', 'Upload failed'], ['done', 'Uploaded'],
  ] as const
  return (
    <div class="grid w-full max-w-sm gap-3">
      {states.map(([state, text]) => (
        <Attachment key={state} state={state === 'error' && retried ? 'done' : state}>
          <AttachmentMedia>{state === 'processing' || state === 'uploading' ? <Spinner /> : 'PDF'}</AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{state + '.pdf'}</AttachmentTitle>
            <AttachmentDescription>{state === 'error' && retried ? 'Uploaded' : text}</AttachmentDescription>
          </AttachmentContent>
          {state === 'error' && !retried ? (
            <AttachmentActions>
              <AttachmentAction aria-label="Retry upload" onClick={() => { retried = true }}>↻</AttachmentAction>
            </AttachmentActions>
          ) : null}
        </Attachment>
      ))}
    </div>
  )
}
