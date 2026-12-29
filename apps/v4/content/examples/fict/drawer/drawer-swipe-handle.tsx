import { Button } from '@/components/ui/button'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'

export default function DrawerSwipeHandleExample() {
  return (
    <Drawer showSwipeHandle handleOnly>
      <DrawerTrigger asChild><Button variant="outline">Open drawer</Button></DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Drag to dismiss</DrawerTitle>
          <DrawerDescription>Swipe down on the handle. You can also press Enter while it has focus.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter><DrawerClose asChild><Button>Close</Button></DrawerClose></DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
