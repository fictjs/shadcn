import { Button } from '@/components/ui/button'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'

export default function DrawerNestedExample() {
  return (
    <Drawer showSwipeHandle>
      <DrawerTrigger asChild><Button variant="outline">Open drawer</Button></DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Publish report</DrawerTitle>
          <DrawerDescription>Review the summary before choosing where to publish.</DrawerDescription>
        </DrawerHeader>
        <Drawer direction="right">
          <DrawerTrigger asChild><Button variant="secondary">Choose a channel</Button></DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Destination</DrawerTitle>
              <DrawerDescription>Return to the report when ready.</DrawerDescription>
            </DrawerHeader>
            <DrawerFooter><DrawerClose asChild><Button>Back to report</Button></DrawerClose></DrawerFooter>
          </DrawerContent>
        </Drawer>
        <DrawerFooter><DrawerClose asChild><Button>Close</Button></DrawerClose></DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
