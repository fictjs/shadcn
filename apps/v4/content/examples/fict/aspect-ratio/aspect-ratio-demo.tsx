import { AspectRatio } from '@/components/ui/aspect-ratio'

export default function AspectRatioDemoExample() {
  return (
    <div class="w-full max-w-96">
      <AspectRatio ratio={16 / 9} class="overflow-hidden rounded-md">
        <img class="h-full w-full object-cover grayscale dark:brightness-20" src="https://avatar.vercel.sh/shadcn1" alt="Photo" />
      </AspectRatio>
    </div>
  )
}
