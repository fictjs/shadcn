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
import { XIcon } from '@/lib/component-icons'

function landscape(sky: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160">
    <rect width="240" height="160" fill="${sky}"/>
    <circle cx="165" cy="58" r="31" fill="#fff7ed"/>
    <path d="M0 144L70 48L150 120L185 88L240 136V160H0Z" fill="#334155"/>
  </svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}

export default function AttachmentImageExample() {
  const images = [
    { name: 'Dawn.svg', src: landscape('#fecaca'), alt: 'Pink sunrise above the hills' },
    { name: 'Dusk.svg', src: landscape('#a5b4fc'), alt: 'Hills under a violet evening sky' },
    { name: 'Noon.svg', src: landscape('#7dd3fc'), alt: 'Blue sky above the hills at noon' },
  ]
  let removed = $state<string[]>([])
  return (
    <div class="grid w-full max-w-md gap-3">
      <AttachmentGroup>
        {images
          .filter(image => !removed.includes(image.name))
          .map(image => (
            <Attachment key={image.name} orientation="vertical">
              <AttachmentMedia variant="image" class="h-24 w-36">
                <img src={image.src} alt={image.alt} />
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>{image.name}</AttachmentTitle>
                <AttachmentDescription>240 × 160</AttachmentDescription>
              </AttachmentContent>
              <AttachmentActions class="absolute end-1 top-1 rounded-full bg-background">
                <AttachmentAction
                  aria-label={'Remove ' + image.name}
                  onClick={() => {
                    removed = [...removed, image.name]
                  }}
                >
                  <XIcon />
                </AttachmentAction>
              </AttachmentActions>
              <AttachmentTrigger asChild>
                <a href={image.src} download={image.name} aria-label={'Download ' + image.name} />
              </AttachmentTrigger>
            </Attachment>
          ))}
      </AttachmentGroup>
      {removed.length > 0 && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            removed = []
          }}
        >
          Restore images
        </Button>
      )}
    </div>
  )
}
