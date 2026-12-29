import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'

export default function DrawerSnapPointsExample() {
  const stops = ['16rem', 0.65, 1] as const
  let snap = $state<number | string | null>(stops[0])
  return (
    <Drawer showSwipeHandle snapPoints={stops} activeSnapPoint={snap} onSnapPointChange={point => { snap = point }}>
      <DrawerTrigger asChild><Button variant="outline">Open drawer</Button></DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Snap points</DrawerTitle>
          <DrawerDescription>Drag or use the arrow keys on the handle to change the height.</DrawerDescription>
        </DrawerHeader>
        <output>Current stop {snap}</output>
        <ul class="grid gap-2">
          {Array.from({ length: 18 }, (_, i) => <li key={i} class="rounded-md bg-muted p-3">Entry {i + 1}</li>)}
        </ul>
        <DrawerFooter><DrawerClose asChild><Button>Close</Button></DrawerClose></DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
