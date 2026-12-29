import { $state } from 'fict'
import { Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle, AttachmentTrigger } from '@/components/ui/attachment'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

export default function AttachmentTriggerExample() {
  let removed = $state(false)
  return (
    <div class="w-full max-w-sm">
      {removed ? <Button variant="outline" onClick={() => { removed = false }}>Restore report</Button> : (
        <Dialog>
          <Attachment>
            <AttachmentMedia>PDF</AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>Research.pdf</AttachmentTitle>
              <AttachmentDescription>Open preview</AttachmentDescription>
            </AttachmentContent>
            <DialogTrigger asChild>
              <AttachmentTrigger aria-label="Preview research report" />
            </DialogTrigger>
            <AttachmentActions>
              <AttachmentAction aria-label="Remove report" onClick={() => { removed = true }}>×</AttachmentAction>
            </AttachmentActions>
          </Attachment>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Research.pdf</DialogTitle>
              <DialogDescription>Summary of six usability sessions</DialogDescription>
            </DialogHeader>
            <p>Five participants completed the checkout without help.</p>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
