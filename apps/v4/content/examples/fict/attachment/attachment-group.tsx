import { $state } from 'fict'
import { Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentGroup, AttachmentMedia, AttachmentTitle } from '@/components/ui/attachment'
import { Button } from '@/components/ui/button'

export default function AttachmentGroupExample() {
  const original = ['Report.pdf', 'Design.svg', 'Data.csv', 'Readme.md']
  let files = $state(original)
  function remove(name: string) {
    files = files.filter(file => file !== name)
  }
  return (
    <div class="grid w-full max-w-md gap-2">
      <AttachmentGroup>
        {files.map(name => (
          <Attachment key={name} size="sm" class="w-48">
            <AttachmentMedia>{name.split('.').at(-1)}</AttachmentMedia>
            <AttachmentContent><AttachmentTitle>{name}</AttachmentTitle></AttachmentContent>
            <AttachmentActions>
              <AttachmentAction aria-label={'Remove ' + name} onClick={() => remove(name)}>×</AttachmentAction>
            </AttachmentActions>
          </Attachment>
        ))}
      </AttachmentGroup>
      <Button size="sm" variant="outline" disabled={files.length === original.length} onClick={() => { files = original }}>Restore files</Button>
    </div>
  )
}
