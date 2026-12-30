import { isProjectName, isProjectTemplate } from "../../../src/core/starter"
import type { CreateDesign } from "./create-design"
import { encodePreset, fonts } from "../../../packages/styles/src/preset"
import items from "../registry/create-items.json"

export type CreateCatalogKind = "component" | "example" | "block" | "chart"

export interface CreateCatalogItem {
  key: string
  block?: string
  id: string
  title: string
  description: string
  kind: CreateCatalogKind
}

export const createKindOrder: CreateCatalogKind[] = ["component", "example", "block", "chart"]

export const createKindLabels: Record<CreateCatalogKind, string> = {
  component: "Components",
  example: "Examples",
  block: "Blocks",
  chart: "Charts",
}

const createComponentItems: CreateCatalogItem[] = [
  {
    key: "component:button",
    id: "button",
    title: "Button",
    description: "Fict shadcn button component",
    kind: "component",
  },
  {
    key: "component:input",
    id: "input",
    title: "Input",
    description: "Fict shadcn input component",
    kind: "component",
  },
  {
    key: "component:dialog",
    id: "dialog",
    title: "Dialog",
    description: "Fict shadcn dialog component",
    kind: "component",
  },
]

const createExampleItems: CreateCatalogItem[] = [
  {
    key: "example:dashboard",
    id: "dashboard",
    block: "dashboard-01",
    title: "Dashboard",
    description: "Admin dashboard example using cards, charts, tables, and sidebar layouts.",
    kind: "example",
  },
  {
    key: "example:tasks",
    id: "tasks",
    block: "tasks-01",
    title: "Tasks Example",
    description: "A task and issue tracker with faceted filters powered by TanStack Table.",
    kind: "example",
  },
  {
    key: "example:playground",
    id: "playground",
    block: "playground-01",
    title: "Playground",
    description: "A prompt workspace with model settings, local presets and request previews.",
    kind: "example",
  },
  {
    key: "example:authentication",
    id: "authentication",
    block: "authentication-01",
    title: "Authentication",
    description: "An account form with email and GitHub sign-in states.",
    kind: "example",
  },
  {
    key: "example:rtl",
    id: "rtl",
    block: "rtl-01",
    title: "RTL",
    description: "Direction-aware forms, commands and menus in Arabic and Hebrew.",
    kind: "example",
  },
]

const createBlockItems: CreateCatalogItem[] = [
  {
    key: "block:dashboard-01",
    id: "dashboard-01",
    title: "Dashboard 01",
    description: "Dense dashboard block with sidebar chrome and analytics surfaces.",
    kind: "block",
  },
  {
    key: "block:sidebar-03",
    id: "sidebar-03",
    title: "Sidebar 03",
    description: "A navigational shell with projects, teams, and user rails.",
    kind: "block",
  },
  {
    key: "block:login-03",
    id: "login-03",
    title: "Login 03",
    description: "Authentication block with split-brand layout and simple form framing.",
    kind: "block",
  },
]

const createChartItems: CreateCatalogItem[] = [
  {
    key: "chart:chart-area-interactive",
    id: "chart-area-interactive",
    title: "Area Chart",
    description: "Interactive area chart with compact dashboard framing.",
    kind: "chart",
  },
  {
    key: "chart:chart-bar-interactive",
    id: "chart-bar-interactive",
    title: "Bar Chart",
    description: "Interactive bar chart with grouped metrics and hover states.",
    kind: "chart",
  },
  {
    key: "chart:chart-line-interactive",
    id: "chart-line-interactive",
    title: "Line Chart",
    description: "Interactive line chart for compact trend inspection.",
    kind: "chart",
  },
]

function displayName(name: string): string {
  return name.split(/[-/]/).map(word => word[0].toUpperCase() + word.slice(1)).join(" ")
}

function catalog(kind: CreateCatalogKind, featured: CreateCatalogItem[]) {
  const pinned = new Set(featured.map(item => item.id))
  return featured.concat(items[kind].filter(id => !pinned.has(id)).map(id => ({
    key: `${kind}:${id}`,
    id,
    title: displayName(id),
    description: id,
    kind,
  })))
}

export const createCatalog: Record<CreateCatalogKind, CreateCatalogItem[]> = {
  component: catalog("component", createComponentItems),
  example: catalog("example", createExampleItems),
  block: catalog("block", createBlockItems),
  chart: catalog("chart", createChartItems),
}

export const previewLayouts = ["preview-02", "preview", "preview-03"].filter(id =>
  createCatalog.block.some(item => item.id === id),
)

export const installThemes = ["theme-default", ...items.theme.filter(name => name !== "theme-default")]
  .map(name => ({ name, title: displayName(name.slice(6)) }))

export const createFontOptions = [...fonts].sort((a, b) => a.title.localeCompare(b.title))

export const createDefaults = {
  kind: "component" as CreateCatalogKind,
  itemId: createCatalog.component[0].id,
  base: "radix",
  theme: installThemes[0].name,
  font: "inter",
  template: "vite",
}

export function findCreateItem(id: string) {
  for (const key of createKindOrder) {
    const item = createCatalog[key].find(candidate => candidate.id === id)
    if (item) return item
  }
}

export function itemCommand(item: CreateCatalogItem) {
  return item.kind === "component" || (item.kind === "example" && !item.block)
    ? `add ${item.id}`
    : `blocks add ${item.block ?? item.id}`
}

export interface CreateFormat {
  tsx?: boolean
  cssVariables?: boolean
}

export function outputFlags(format: CreateFormat, initial = true) {
  return [
    ...(initial && format.tsx === false ? ["--javascript"] : []),
    ...(format.cssVariables === false ? ["--no-css-variables"] : []),
  ]
}

export function buildCreateInstallCommand(
  item: CreateCatalogItem, theme: string, font = createDefaults.font, design?: CreateDesign,
  project?: CreateFormat & { name: string; template: string; monorepo?: boolean },
): string {
  const cli = "pnpm dlx @fictjs/shadcn@latest"
  const install = itemCommand(item)
  const flags = [design?.rtl && "--rtl", design?.pointer && "--pointer"].filter(Boolean)
  if (project) {
    if (!isProjectTemplate(project.template) || !isProjectName(project.name)) return ""
    const settings = design?.preset ? ["--preset", encodePreset(design.preset), ...flags] : ["--font", font, theme]
    const layout = project.monorepo ? ["--monorepo"] : []
    const init = [cli, "init --template", project.template, "--name", project.name, ...layout, ...outputFlags(project), ...settings, item.block ?? item.id].join(" ")
    return [init, `cd ${project.name}`, "pnpm dev"].join("\n")
  }
  if (design?.preset) {
    const init = [cli, "init --preset", encodePreset(design.preset), ...flags].join(" ")
    return [init, `${cli} ${install}`].join("\n")
  }
  return [`${cli} init --font ${font}`, `${cli} theme apply ${theme}`, `${cli} ${install}`].join("\n")
}
