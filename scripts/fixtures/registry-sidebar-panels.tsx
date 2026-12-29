import { Sidebar07Block } from '@/components/blocks/sidebar-07'
import { Sidebar08Block } from '@/components/blocks/sidebar-08'
import { Sidebar09Block } from '@/components/blocks/sidebar-09'
import { Sidebar10Block } from '@/components/blocks/sidebar-10'
import { Sidebar11Block } from '@/components/blocks/sidebar-11'

export default function SidebarPanelsFixture() {
  return (
    <div>
      <div id="icons"><Sidebar07Block /></div>
      <div id="inset"><Sidebar08Block /></div>
      <div id="mail"><Sidebar09Block /></div>
      <div id="popover"><Sidebar10Block /></div>
      <div id="tree"><Sidebar11Block /></div>
    </div>
  )
}
