import { Sidebar02Block } from '@/components/blocks/sidebar-02'
import { Sidebar05Block } from '@/components/blocks/sidebar-05'
import { Sidebar06Block } from '@/components/blocks/sidebar-06'

export default function SidebarBlocksFixture() {
  return (
    <div>
      <div id="sections"><Sidebar02Block /></div>
      <div id="submenus"><Sidebar05Block /></div>
      <div id="dropdowns"><Sidebar06Block /></div>
    </div>
  )
}
