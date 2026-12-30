import { $state } from 'fict'
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from '@/components/ui/attachment'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { CheckIcon, ClockIcon, FileTextIcon, FileWarningIcon, RefreshCwIcon, XIcon } from '@/lib/example-icons'

const files = [
  { state: 'idle', name: 'selected-file.pdf', status: 'Ready to upload', icon: () => <ClockIcon /> },
  { state: 'uploading', name: 'design-system.zip', status: 'Uploading · 64%', icon: () => <Spinner /> },
  { state: 'processing', name: 'market-research.pdf', status: 'Processing document', icon: () => <FileTextIcon /> },
  {
    state: 'error',
    name: 'financial-model.xlsx',
    status: 'Upload failed. Try again.',
    icon: () => <FileWarningIcon />,
  },
  { state: 'done', name: 'uploaded-report.pdf', status: 'Uploaded · 1.8 MB', icon: () => <CheckIcon /> },
] as const

export default function AttachmentStatesExample() {
  let retried = $state(false)
  let removed = $state<string[]>([])
  return (
    <div class="grid w-full max-w-sm gap-3">
      {files
        .filter(file => !removed.includes(file.name))
        .map(file => (
          <Attachment key={file.name} state={file.state === 'error' && retried ? 'done' : file.state}>
            <AttachmentMedia>{file.state === 'error' && retried ? <CheckIcon /> : file.icon()}</AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>{file.name}</AttachmentTitle>
              <AttachmentDescription>
                {file.state === 'error' && retried ? 'Uploaded' : file.status}
              </AttachmentDescription>
            </AttachmentContent>
            <AttachmentActions>
              {file.state === 'error' && !retried ? (
                <AttachmentAction
                  aria-label="Retry upload"
                  onClick={() => {
                    retried = true
                  }}
                >
                  <RefreshCwIcon />
                </AttachmentAction>
              ) : null}
              <AttachmentAction
                aria-label={file.state === 'uploading' ? 'Cancel upload' : 'Remove ' + file.name}
                onClick={() => {
                  removed = [...removed, file.name]
                }}
              >
                <XIcon />
              </AttachmentAction>
            </AttachmentActions>
          </Attachment>
        ))}
      {removed.length > 0 && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            removed = []
          }}
        >
          Restore files
        </Button>
      )}
    </div>
  )
}
