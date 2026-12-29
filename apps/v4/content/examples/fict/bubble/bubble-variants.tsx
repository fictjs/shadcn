import { Bubble, BubbleContent, BubbleGroup } from '@/components/ui/bubble'

export default function BubbleVariantsExample() {
  const variants = ['default', 'secondary', 'muted', 'tinted', 'outline', 'ghost', 'destructive'] as const
  return (
    <BubbleGroup class="w-full max-w-sm gap-2">
      {variants.map(variant => (
        <Bubble key={variant} variant={variant}>
          <BubbleContent class="capitalize">{variant}</BubbleContent>
        </Bubble>
      ))}
    </BubbleGroup>
  )
}
