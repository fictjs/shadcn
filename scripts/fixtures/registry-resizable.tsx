import { $state } from 'fict'
import { ResizablePanel, ResizablePanelGroup, ResizableHandle, type GroupHandle, type PanelHandle } from '@/components/ui/resizable'

export default function ResizableFixture() {
  let rtl = $state(false)
  let active = $state(false)
  let final = $state('')
  const first = { current: null as PanelHandle | null }
  const group = { current: null as GroupHandle | null }
  return (
    <div>
      <ResizablePanelGroup dir={rtl ? 'rtl' : 'ltr'} orientation="horizontal" style={{ width: '403px', height: '303px' }}
        groupRef={group} onLayoutChanged={layout => { final = layout.first.toFixed(1) }}>
        <ResizablePanel id="first" defaultSize="30%" minSize="60px" maxSize="65%" collapsible panelRef={first}>
          <button type="button">Left</button>
        </ResizablePanel>
        <ResizableHandle aria-label="Side" withHandle onDragging={next => { active = next }} />
        <ResizablePanel id="second" defaultSize="70%">
          <ResizablePanelGroup direction="vertical" class="border-0">
            <ResizablePanel defaultSize={40}>Top</ResizablePanel>
            <ResizableHandle aria-label="Height" />
            <ResizablePanel>Bottom</ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
      <output>{active ? 'drag' : final}</output>
      <button type="button" onClick={() => { rtl = !rtl }}>RTL</button>
      <button type="button" onClick={() => first.current?.resize('100px')}>Resize</button>
      <button type="button" onClick={() => group.current?.setLayout({ first: 45, second: 55 })}>Restore</button>
    </div>
  )
}
