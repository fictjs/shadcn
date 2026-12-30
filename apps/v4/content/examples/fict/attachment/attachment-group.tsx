import { $state } from 'fict'
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from '@/components/ui/attachment'
import { Button } from '@/components/ui/button'
import { FileCodeIcon, FileTextIcon, TableIcon, XIcon } from '@/lib/example-icons'

function landscape(sky: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160">
    <rect width="240" height="160" fill="${sky}"/>
    <circle cx="165" cy="58" r="31" fill="#fff7ed"/>
    <path d="M0 144L70 48L150 120L185 88L240 136V160H0Z" fill="#334155"/>
  </svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}

export default function AttachmentGroupExample() {
  const original = [
    { name: 'Report.pdf', meta: 'PDF · 1.4 MB' },
    { name: 'Design.svg', meta: 'SVG · 240 × 160' },
    { name: 'Data.csv', meta: 'CSV · 18 KB' },
    { name: 'Readme.md', meta: 'Markdown · 12 KB' },
  ]
  let files = $state(original)
  function remove(name: string) {
    files = files.filter(file => file.name !== name)
  }
  return (
    <div class="grid w-full max-w-md gap-2">
      <AttachmentGroup>
        {files.map(file => (
          <Attachment key={file.name} class="w-64">
            {file.name.endsWith('.svg') ? (
              <AttachmentMedia variant="image">
                <img src={landscape('#fecaca')} alt="Dawn above the hills" />
              </AttachmentMedia>
            ) : (
              <AttachmentMedia>
                {file.name.endsWith('.pdf') ? (
                  <FileTextIcon />
                ) : file.name.endsWith('.csv') ? (
                  <TableIcon />
                ) : (
                  <FileCodeIcon />
                )}
              </AttachmentMedia>
            )}
            <AttachmentContent>
              <AttachmentTitle>{file.name}</AttachmentTitle>
              <AttachmentDescription>{file.meta}</AttachmentDescription>
            </AttachmentContent>
            <AttachmentActions>
              <AttachmentAction aria-label={'Remove ' + file.name} onClick={() => remove(file.name)}>
                <XIcon />
              </AttachmentAction>
            </AttachmentActions>
          </Attachment>
        ))}
      </AttachmentGroup>
      <Button
        size="sm"
        variant="outline"
        disabled={files.length === original.length}
        onClick={() => {
          files = original
        }}
      >
        Restore files
      </Button>
    </div>
  )
}
