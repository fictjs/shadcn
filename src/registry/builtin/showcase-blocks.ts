import sera01Source from '../../../templates/blocks/sera-01.tsx?raw'
import preview03Source from '../../../templates/blocks/preview-03.tsx?raw'
import preview02Source from '../../../templates/blocks/preview-02.tsx?raw'
import previewSource from '../../../templates/blocks/preview.tsx?raw'
import newComponents01Source from '../../../templates/blocks/new-components-01.tsx?raw'
import dashboardAnalytics from '../../../templates/blocks/dashboard-01-analytics.tsx?raw'
import dashboardReports from '../../../templates/blocks/dashboard-01-reports.tsx?raw'
import dashboardData from '../../../templates/blocks/dashboard-01-data.ts?raw'
import dashboard01Source from '../../../templates/blocks/dashboard-01.tsx?raw'
import rtlData from '../../../templates/blocks/rtl-01-data.ts?raw'
import rtl01Source from '../../../templates/blocks/rtl-01.tsx?raw'
import authSource from '../../../templates/blocks/authentication-01.tsx?raw'
import app01Source from '../../../templates/blocks/app-01.tsx?raw'
import playgroundData from '../../../templates/blocks/playground-01-data.ts?raw'
import playground01Source from '../../../templates/blocks/playground-01.tsx?raw'
import taskData from '../../../templates/blocks/tasks-01-data.ts?raw'
import tasks01Source from '../../../templates/blocks/tasks-01.tsx?raw'
import { blockSource } from './source-template'

function exampleWithData(name: string, description: string, source: string, data: string, dependencies?: string[]) {
  return blockSource(name, description, source, dependencies, { 'data.ts': data })
}

export const showcaseBlocks = [
  blockSource('preview-03', 'Four streaming AI SDK chat examples with transcripts, attachments and a group conversation', preview03Source, ['@shadcn/helpers@0.3.0']),
  blockSource('preview-02', 'Finance, home and publishing controls in a responsive gallery.', preview02Source),
  blockSource('preview', 'A gallery of project, development, productivity, profile and analytics panels', previewSource),
  blockSource('new-components-01', 'Search projects and filter running deployments using field, item and empty states', newComponents01Source),
  exampleWithData('tasks-01', 'Task tracker with faceted filters, row editing, selection and pagination', tasks01Source, taskData),
  exampleWithData('playground-01', 'Prompt playground with local presets, model settings and request previews', playground01Source, playgroundData, ['@fictjs/hooks@0.32.0']),
  blockSource('authentication-01', 'Responsive email and GitHub sign-in form with local loading states', authSource, ['@fictjs/id']),
  exampleWithData('rtl-01', 'Arabic and Hebrew components with localized fields, actions and overlays', rtl01Source, rtlData),
  blockSource('dashboard-01', 'Responsive dashboard with device trends and an editable, reorderable report table', dashboard01Source, ['@fictjs/id'], {
    'analytics.tsx': dashboardAnalytics,
    'reports.tsx': dashboardReports,
    'data.ts': dashboardData,
  }),
  blockSource('sera-01', 'Editorial dashboard with audience analytics, article editing and an illustrated media library', sera01Source),
  blockSource('app-01', 'Local task manager with completion, removal and cross-tab updates', app01Source),
  blockSource('button-01', 'A centered gradient button', `import { Button } from '@/components/ui/button'

export function Button01Block() {
  return (
    <div class="grid min-h-svh place-items-center">
      <Button type="button" class="bg-linear-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700">
        Amazing Button
      </Button>
    </div>
  )
}
`),
]
