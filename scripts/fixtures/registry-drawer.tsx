import { $state } from 'fict'
import {
  Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger,
} from '@/components/ui/drawer'

export default function DrawerFixture() {
  let snap = $state<number | string | null>('12rem')
  let clicks = $state(0)
  let docked = $state(true)
  let side = $state(false)
  let background: HTMLButtonElement | null = null
  let search: HTMLInputElement | null = null
  return (
    <div>
      <button type="button" ref={node => { background = node }} onClick={() => { clicks++ }}>Background {clicks}</button>
      <Drawer direction={side ? 'left' : 'bottom'} showSwipeHandle snapPoints={['12rem', 0.6, 1]} activeSnapPoint={snap}
        onSnapPointChange={value => { snap = value }}>
        <DrawerTrigger>Open stack</DrawerTrigger>
        <DrawerContent>
          <DrawerTitle>Workspace</DrawerTitle>
          <DrawerDescription>Resize this drawer</DrawerDescription>
          <button type="button" onClick={() => { side = !side }}>Rotate stack</button>
          <Drawer direction="right" showSwipeHandle>
            <DrawerTrigger>More options</DrawerTrigger>
            <DrawerContent>
              <DrawerTitle>Options</DrawerTitle>
              <DrawerDescription>Nested settings</DrawerDescription>
              <DrawerClose>Done</DrawerClose>
            </DrawerContent>
          </Drawer>
        </DrawerContent>
      </Drawer>
      <Drawer swipeDirection={docked ? 'right' : 'down'} modal={false} disablePointerDismissal>
        <DrawerTrigger>Open inspector</DrawerTrigger>
        <DrawerContent onOpenAutoFocus={event => { event.preventDefault(); search?.focus() }}
          onCloseAutoFocus={event => { event.preventDefault(); background?.focus() }}>
          <DrawerTitle>Inspector</DrawerTitle>
          <DrawerDescription>Can stay open</DrawerDescription>
          <button type="button" onClick={() => { docked = !docked }}>Change side</button>
          <input aria-label="Inspector search" ref={node => { search = node }} />
          <DrawerClose>Done</DrawerClose>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
