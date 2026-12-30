import { $state } from 'fict'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogPortal, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { MoreHorizontalIcon } from '@/lib/component-icons'

export default function DropdownMenuDialogExample() {
  let fileName = $state('Document.txt')
  let action = $state<'new' | 'share' | null>(null)
  let result = $state('')
  let trigger: HTMLButtonElement | null = null
  function holdFocus(event: Event) {
    if (action) event.preventDefault()
  }
  function restoreFocus(event: Event) {
    event.preventDefault()
    trigger?.focus()
  }
  return (
    <div class="flex items-center gap-4">
      <span>{fileName}</span>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" aria-label="File actions" ref={node => { trigger = node }}><MoreHorizontalIcon class="size-4" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" onCloseAutoFocus={holdFocus}>
          <DropdownMenuLabel>File actions</DropdownMenuLabel>
          <DropdownMenuItem onSelect={() => { action = 'new' }}>New file</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => { action = 'share' }}>Share</DropdownMenuItem>
          <DropdownMenuItem disabled>Download</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={action !== null} onOpenChange={next => { if (!next) action = null }}>
        <DialogPortal>
          <DialogContent onCloseAutoFocus={restoreFocus}>
            <DialogHeader>
              <DialogTitle>{action === 'new' ? 'Create file' : 'Share file'}</DialogTitle>
              <DialogDescription>{action === 'new' ? 'Give this file a name.' : 'Enter the email of the person to invite.'}</DialogDescription>
            </DialogHeader>
            <form class="grid gap-4" onSubmit={event => {
              event.preventDefault()
              const value = String(new FormData(event.currentTarget).get('value')).trim()
              if (!value) return
              if (action === 'new') fileName = value
              result = action === 'new' ? 'Draft created' : 'Invitation prepared for ' + value
              action = null
            }}>
              <Field>
                <FieldLabel for="file-value">{action === 'new' ? 'File name' : 'Email'}</FieldLabel>
                <Input id="file-value" name="value" required type={action === 'new' ? 'text' : 'email'} />
              </Field>
              <DialogFooter>
                <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                <Button type="submit">{action === 'new' ? 'Create' : 'Prepare invitation'}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </DialogPortal>
      </Dialog>
      <output class="text-sm text-muted-foreground">{result}</output>
    </div>
  )
}
