import { $state } from 'fict'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup, type PanelHandle } from '@/components/ui/resizable'
import { Button } from '@/components/ui/button'

export default function ResizableDemoWithHandleExample() {
  let percent = $state(35)
  const sidebar = { current: null as PanelHandle | null }
  function toggle() {
    if (sidebar.current?.isCollapsed()) sidebar.current.expand()
    else sidebar.current?.collapse()
  }
  return (
    <div class="grid w-full max-w-lg gap-3">
      <ResizablePanelGroup orientation="horizontal" class="h-48" onLayoutChange={layout => { percent = Math.round(layout.sidebar) }}>
        <ResizablePanel id="sidebar" defaultSize="35%" minSize="18%" maxSize="70%" collapsible panelRef={sidebar}>
          <div class="grid h-full place-items-center">Sidebar</div>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize sidebar" />
        <ResizablePanel><div class="grid h-full place-items-center">Workspace</div></ResizablePanel>
      </ResizablePanelGroup>
      <div class="flex items-center justify-between">
        <output>Sidebar {percent}%</output>
        <Button variant="outline" onClick={toggle}>{percent ? 'Collapse' : 'Expand'}</Button>
      </div>
    </div>
  )
}
