# @fictjs/shadcn-table

Use TanStack Table 9 in Fict. This adapter provides table state, reactive option reads,
atom subscriptions and cell rendering. It has no React dependency.

```tsx
import { columnVisibilityFeature, createColumnHelper, tableFeatures } from '@tanstack/table-core'
import { FlexRender, useTable } from '@fictjs/shadcn-table'

const features = tableFeatures({ columnVisibilityFeature })
type Project = { id: string; name: string }
const helper = createColumnHelper<typeof features, Project>()
const columns = helper.columns([
  helper.accessor('name', { header: 'Project', cell: cell => cell.getValue() }),
])

export function Projects(props: { rows: Project[] }) {
  const table = useTable(() => ({
    features, columns, data: props.rows, getRowId: row => row.id,
  }))
  return (
    <ul>
      {table.getRowModel().rows.map(row => (
        <li key={row.id}><FlexRender cell={row.getVisibleCells()[0]} /></li>
      ))}
    </ul>
  )
}
```

Call `useTable` once inside a Fict component or root. Set up features and external
atoms once. Pass an options accessor to change data, columns or controlled state.
Register each row model and any named filter functions you use in `tableFeatures`.
Fict root disposal cancels scheduled table work and closes subscriptions.

The adapter targets the API of `@tanstack/table-core@9.0.0`. Consumers also
importing Table Core directly should install this version. CommonJS requires Node
22.13 or newer for Table Core's ESM entry point.
