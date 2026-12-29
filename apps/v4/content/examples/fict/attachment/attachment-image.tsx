import { Attachment, AttachmentContent, AttachmentDescription, AttachmentGroup, AttachmentMedia, AttachmentTitle, AttachmentTrigger } from '@/components/ui/attachment'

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
  ]
  return (
    <AttachmentGroup class="w-full max-w-md">
      {images.map(image => (
        <Attachment key={image.name} orientation="vertical">
          <AttachmentMedia variant="image" class="h-24 w-36">
            <img src={image.src} alt={image.alt} />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{image.name}</AttachmentTitle>
            <AttachmentDescription>240 × 160</AttachmentDescription>
          </AttachmentContent>
          <AttachmentTrigger asChild>
            <a href={image.src} download={image.name} aria-label={'Download ' + image.name} />
          </AttachmentTrigger>
        </Attachment>
      ))}
    </AttachmentGroup>
  )
}
