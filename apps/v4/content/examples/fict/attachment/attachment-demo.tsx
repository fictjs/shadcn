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
  AttachmentTrigger,
} from '@/components/ui/attachment'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { FileCodeIcon, XIcon } from '@/lib/example-icons'

function landscape(sky: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160">
    <rect width="240" height="160" fill="${sky}"/>
    <circle cx="165" cy="58" r="31" fill="#fff7ed"/>
    <path d="M0 144L70 48L150 120L185 88L240 136V160H0Z" fill="#334155"/>
  </svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}

export default function AttachmentDemo() {
  const images = [
    { name: 'Dawn.svg', src: landscape('#fecaca'), alt: 'Pink sunrise above the hills' },
    { name: 'Dusk.svg', src: landscape('#a5b4fc'), alt: 'Hills under a violet evening sky' },
    { name: 'Noon.svg', src: landscape('#7dd3fc'), alt: 'Blue sky above the hills at noon' },
  ]
  let removed = $state(false)
  let details = $state(false)
  let cancelled = $state(false)
  return (
    <div class="grid w-full max-w-md gap-3">
      <AttachmentGroup>
        {images.map(image => (
          <Attachment key={image.name} orientation="vertical">
            <AttachmentMedia variant="image" class="h-24 w-36">
              <img src={image.src} alt={image.alt} />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>{image.name}</AttachmentTitle>
              <AttachmentDescription>SVG · 240 × 160</AttachmentDescription>
            </AttachmentContent>
          </Attachment>
        ))}
      </AttachmentGroup>
      {cancelled ? (
        <Button
          variant="outline"
          onClick={() => {
            cancelled = false
          }}
        >
          Resume upload
        </Button>
      ) : (
        <Attachment state="uploading">
          <AttachmentMedia>
            <Spinner />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>sales-dashboard.pdf</AttachmentTitle>
            <AttachmentDescription>Uploading · 64%</AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction
              aria-label="Cancel upload"
              onClick={() => {
                cancelled = true
              }}
            >
              <XIcon />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
      )}
      {removed ? (
        <Button
          variant="outline"
          onClick={() => {
            removed = false
          }}
        >
          Restore file
        </Button>
      ) : (
        <Attachment>
          <AttachmentMedia>
            <FileCodeIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>message-renderer.tsx</AttachmentTitle>
            <AttachmentDescription>{details ? 'Updated today · 86 lines' : 'TypeScript · 12 KB'}</AttachmentDescription>
          </AttachmentContent>
          <AttachmentTrigger
            aria-label="File details"
            aria-pressed={details}
            onClick={() => {
              details = !details
            }}
          />
          <AttachmentActions>
            <AttachmentAction
              aria-label="Remove message-renderer.tsx"
              onClick={() => {
                removed = true
              }}
            >
              <XIcon />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
      )}
    </div>
  )
}
