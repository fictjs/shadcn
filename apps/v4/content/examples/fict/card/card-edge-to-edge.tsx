import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'

export default function CardEdgeToEdgeExample() {
  return (
    <Card class="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Release history</CardTitle>
        <CardDescription>Most recent versions</CardDescription>
      </CardHeader>
      <CardContent class="-mb-(--card-spacing)">
        <div class="-mx-(--card-spacing) max-h-48 overflow-y-auto border-t bg-muted/50 px-(--card-spacing)" tabIndex={0}>
          {Array.from({ length: 10 }, (_, i) => (
            <p key={i} class="border-b py-3 last:border-0">Build {100 - i}</p>
          ))}
        </div>
      </CardContent>
      <CardFooter>10 builds</CardFooter>
    </Card>
  )
}
