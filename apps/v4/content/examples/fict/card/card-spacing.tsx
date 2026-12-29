import { $state } from 'fict'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Button } from '@/components/ui/button'

export default function CardSpacingExample() {
  let step = $state('4')
  return (
    <div class="grid w-full max-w-sm justify-items-center gap-5">
      <ToggleGroup type="single" variant="outline" value={step} aria-label="Card spacing"
        onValueChange={next => { if (next) step = next }}>
        {['4', '5', '6', '8'].map(n => <ToggleGroupItem key={n} value={n} aria-label={'Spacing ' + n}>{n}</ToggleGroupItem>)}
      </ToggleGroup>
      <Card class="w-full" style={{ '--card-spacing': Number(step) * 4 + 'px' }}>
        <CardHeader>
          <CardTitle>Weekly digest</CardTitle>
          <CardDescription>Monday morning updates</CardDescription>
        </CardHeader>
        <CardContent>Highlights, team changes and upcoming events.</CardContent>
        <CardFooter><Button variant="outline">Manage preferences</Button></CardFooter>
      </Card>
    </div>
  )
}
