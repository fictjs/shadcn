import { DemoSidebarGroupActionBlock } from '@/components/blocks/demo-sidebar-group-action'
import { DemoSidebarMenuActionBlock } from '@/components/blocks/demo-sidebar-menu-action'
import { DemoSidebarControlledBlock } from '@/components/blocks/demo-sidebar-controlled'
import { Sidebar02Block } from '@/components/blocks/sidebar-02'
import { Sidebar05Block } from '@/components/blocks/sidebar-05'
import { Sidebar06Block } from '@/components/blocks/sidebar-06'

export default function SidebarBlocksFixture() {
  return (
    <div>
      <div id="sections"><Sidebar02Block /></div>
      <div id="submenus"><Sidebar05Block /></div>
      <div id="dropdowns"><Sidebar06Block /></div>
      <div id="projects"><DemoSidebarGroupActionBlock /></div>
      <div id="pin"><DemoSidebarMenuActionBlock /></div>
      <div id="controlled"><DemoSidebarControlledBlock /></div>
    </div>
  )
}
