import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'

export default function DrawerNonModalExample() {
  let count = $state(0)
  return (
    <div class="flex flex-wrap gap-3">
      <Button onClick={() => { count++ }}>Background clicks {count}</Button>
      <Drawer modal={false} disablePointerDismissal swipeDirection="right">
        <DrawerTrigger asChild><Button variant="outline">Open drawer</Button></DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Inspector</DrawerTitle>
            <DrawerDescription>The page stays interactive. Use Close or Escape to dismiss this inspector.</DrawerDescription>
          </DrawerHeader>
            <DrawerFooter><DrawerClose asChild><Button>Close</Button></DrawerClose></DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
