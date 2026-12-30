import { $state } from 'fict'
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from '@/components/ui/attachment'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { CopyIcon, FileSearchIcon, XIcon } from '@/lib/example-icons'

export default function AttachmentTriggerExample() {
  let removed = $state(false)
  let status = $state('')
  async function copyLink() {
    const url = new URL(window.location.href)
    url.hash = 'research-summary'
    try {
      await navigator.clipboard.writeText(url.href)
      status = 'Link copied'
    } catch {
      status = 'Could not copy the link'
    }
  }
  return (
    <div id="research-summary" class="grid w-full max-w-sm gap-2">
      {removed ? (
        <Button
          variant="outline"
          onClick={() => {
            removed = false
          }}
        >
          Restore report
        </Button>
      ) : (
        <Dialog>
          <Attachment>
            <AttachmentMedia>
              <FileSearchIcon />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>research-summary.pdf</AttachmentTitle>
              <AttachmentDescription>Open preview dialog</AttachmentDescription>
            </AttachmentContent>
            <DialogTrigger asChild>
              <AttachmentTrigger aria-label="Preview research report" />
            </DialogTrigger>
            <AttachmentActions>
              <AttachmentAction aria-label="Copy link" onClick={copyLink}>
                <CopyIcon />
              </AttachmentAction>
              <AttachmentAction
                aria-label="Remove report"
                onClick={() => {
                  removed = true
                  status = ''
                }}
              >
                <XIcon />
              </AttachmentAction>
            </AttachmentActions>
          </Attachment>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>research-summary.pdf</DialogTitle>
              <DialogDescription>Summary of six usability sessions</DialogDescription>
            </DialogHeader>
            <p>Five participants completed the checkout without help.</p>
          </DialogContent>
        </Dialog>
      )}
      <span role="status" class="text-xs text-muted-foreground">
        {status}
      </span>
    </div>
  )
}
