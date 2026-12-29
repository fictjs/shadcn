import { Sidebar12Block } from '@/components/blocks/sidebar-12'
import { Sidebar13Block } from '@/components/blocks/sidebar-13'
import { Sidebar14Block } from '@/components/blocks/sidebar-14'
import { Sidebar15Block } from '@/components/blocks/sidebar-15'
import { Sidebar16Block } from '@/components/blocks/sidebar-16'
import { V0Sidebar16Block } from '@/components/blocks/v0-sidebar-16'

export default function SidebarLayoutsFixture() {
  return (
    <div>
      <div id="dates"><Sidebar12Block /></div>
      <div id="settings"><Sidebar13Block /></div>
      <div id="right"><Sidebar14Block /></div>
      <div id="dual"><Sidebar15Block /></div>
      <div id="site"><Sidebar16Block /></div>
      <div id="classic"><V0Sidebar16Block /></div>
    </div>
  )
}
