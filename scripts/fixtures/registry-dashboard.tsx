import { createSignal } from 'fict/advanced'
import { Dashboard01Block } from '@/components/blocks/dashboard-01'

export default function DashboardFixture() {
  const action = createSignal('')
  return (
    <div>
      <div id="dashboard"><Dashboard01Block onAction={(name, item) => action([name, item].filter(Boolean).join(' '))} /></div>
      <span data-host-action="">{action()}</span>
    </div>
  )
}
