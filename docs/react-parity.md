# React shadcn/ui coverage in Fict

The comparison uses [shadcn-ui/ui at 00d00f6a](https://github.com/shadcn-ui/ui/tree/00d00f6a6c64c5854dcfa5be1351d9f00c57383c), including `shadcn` 4.24.1. The [reference fixture](../test/fixtures/react-registry.json) records the exact revision. The changes in this checkout are unreleased. Use the [local CLI](../README.md#try-the-source-cli) to reproduce them.

## Registry and examples

The comparison takes the union of Radix, Base, Aria, UI SDK and New York v4 sources. It also reads legacy default and New York manifests. When a component exists in more than one base, the Fict registry provides a single implementation and combines the required public names. For example, one `select` entry provides both single and multiple selection.

| Reference | What the checks compare |
| --- | --- |
| 65 items in the public React index | Names and item types in the Fict website and CLI indexes, with paths to the corresponding Fict manifests |
| 98 documentation topics | Component, AI Elements, form, helper, React package and utility guides, grouped by section across bases. The tests resolve Fict aliases and check the guide navigation and preview catalog. |
| 72 modules | 436 named exports, including types, and 405 `data-slot` names |
| 931 UI prop names | TypeScript checks the installed components against the explicitly named JSX attributes used in Radix, Base, Aria, UI SDK and New York v4 blocks, charts, examples and featured applications, including RTL imports |
| 65 blocks and 70 charts | Current and legacy names, cards in three preview layouts, and chart recipes with the reference data, series, colors, axes, icons, legends and trend captions |
| 752 distinct examples | Installable manifests for the union of the source and documentation example directories |
| 63 galleries | 477 named cases, 315 gallery icon mappings and 649 documentation icon uses |
| 16 landing page cards | The Cards link on the Fict home page opens `/examples/cards`. It shares the installed `preview-02` cards and message scroller demo. Narrow layouts keep all the cards available. |
| 5 featured applications | Authentication, Dashboard, Playground, RTL and Tasks, including 16 RTL demonstrations |
| 3 legacy themes and 24 v4 palettes | Registry names and color data, including light and dark modes |
| 24 CLI command paths and aliases | The installed executable recognizes each command and its documented option names, with 49 distinct long and short flags |
| 7 MCP tools | The packed CLI completes an editor handshake over stdio, exposes the 13 expected input keys across the tools and handles a request to each |
| 9 JavaScript entry points | 111 public values, 26 type exports and 22 parts of compound components |

The [chart package](../packages/charts/README.md) renders SVG from Fict data. The interactive area, line and bar charts use daily samples from April through June 2024. The area picker includes both ends of the selected range. Changing the month in the pie chart updates its center value. Selecting a slice with the keyboard updates the month picker too. Tests mount the 70 chart blocks individually, then exercise the controls together.

Install `dashboard-01` with `fictcn blocks add dashboard-01`. Its four files contain the layout, analytics, reports and sample data. The report table supports editing targets, limits and reviewers, reordering sections by pointer or keyboard, and managing document shortcuts. Edits last until the block unmounts. As in the reference, Outline contains the table and the other three report views contain empty panels.

`Dashboard01Block` accepts an optional `avatar` URL and shows the initials CN as a fallback. Supply `onAction(action, document?)` to handle the account menu, Inbox, Word Assistant and Share. The local example displays a notice when no handler is provided. Sharing passes the document name as the second argument.

The comparison checks the values and order of all 68 report rows, 91 daily samples, six monthly samples and 100 task rows in the installable blocks. Refreshing the reference also checks the dashboard data against the featured application and all four dashboard registry sources.

The [Fict index](../apps/v4/public/r/index.json) includes additional Fict-specific items. The counts in [the inventory](../README.md#built-in-registry) cover that whole catalog. An installed example can bring in several other entries. The website's featured example pages also reuse installable blocks.

## Using the equivalents

| React ecosystem | Fict implementation |
| --- | --- |
| `shadcn` and `shadcn/registry` | `@fictjs/shadcn` and `@fictjs/shadcn/registry`. The latter exposes the 24 runtime names of the project-aware registry API, including the error classes. |
| `@shadcn/registry` and its schemas | Use `@fictjs/shadcn/registry` for project discovery, querying and installation. Use [shadcn-registry](../packages/registry/README.md) for standalone parsing, local files, building, schemas and transforms. |
| `shadcn/schema`, `/icons`, `/mcp`, `/preset` and `/utils` | Use the corresponding paths under `@fictjs/shadcn`. Fict project settings live in `fictcn.json`. |
| `@shadcn/react/message-scroller` and `/questionnaire` | Use the corresponding paths under [shadcn-primitives](../packages/primitives/README.md). The package also implements Fict render composition, keyboard handling and browser primitives. |
| React Aria collection selection | [shadcn-aria](../packages/aria/README.md) implements controlled and uncontrolled selection by key, including Shift ranges and disabled items. |
| Recharts, TanStack Table and form adapters | [SVG charts](../packages/charts/README.md), [table bindings](../packages/table/README.md) and [form bindings](../packages/form/README.md) use reactive Fict accessors. |
| Chat, AI Elements and streaming output | [AI SDK chat](../packages/chat/README.md), [TanStack AI](../packages/tanstack-ai/README.md), [message parts](../packages/message-parts/README.md) and [Markdown](../packages/markdown/README.md). Framework-independent `@shadcn/helpers` can be used directly. |
| Design presets and presentation | [Styles](../packages/styles/README.md), [icons](../packages/icons/README.md), [color mode](../packages/themes/README.md) and [Typeset](../packages/typeset/README.md). |
| Application templates | Vite for client rendering, Kit with the Node adapter for SSR, and Kit with the static adapter for prerendering. Each supports JS, TS and shared UI workspaces. |

The command check covers option names. For `init` and `docs`, choose `--base fict` or its `radix` alias. The CLI installs a combined Fict implementation for each entry. Use `--template vite`, `kit` or `start` for a new application. Provide a name or code to `--preset` and explicit parts to `apply --only`. Framework-specific starters, interactive prompts, defaults and command output can differ from React.

The Fict base uses `@fictjs/radix-ui` and local primitives. Use Fict props, signals and events when adapting React examples. React hooks, JSX runtime objects, renderer-specific ref contracts and Next.js server components are outside the compatibility surface. The CLI cannot convert arbitrary third-party React registry sources into Fict. The reference's hosted v0 service, private Figma assets and deployment credentials are also outside the local implementation.

Calendar supports single, multiple and range selection with native local `Date` values and `{ from, to }` ranges. A nested `I18nProvider` supplies the default locale and direction. The Aria-style trigger form pairs its control and overlay inside the trigger, as in `<DialogTrigger><Button>Open</Button><Dialog>…</Dialog></DialogTrigger>`. The separate Radix-style `TooltipTrigger` form requires a `TooltipProvider`.

For generated code, read the [upgrade notes](../apps/v4/content/docs/(root)/changelog.mdx) before updating. In particular, `InputOTP` associates `id` with the first input and accepts `containerId` for the wrapper. The default mobile breakpoint ends at 767px. New Kit starters run the Kit Vite plugin for `dev` so dependency optimization preserves hook metadata. Existing projects keep their scripts.

## Reproducing the comparison

From the repository root, install the workspace dependencies and build the CLI and packages first. Run these checks against the committed reference.

```bash
pnpm install --frozen-lockfile
pnpm build:packages
pnpm build
pnpm verify:website
pnpm verify:parity
pnpm test
```

`verify:parity` checks names and structure. `pnpm verify:registry` additionally checks UI prop names in the installed TypeScript source, including attributes on aliased imports. It skips spreads, refs, keys, `aria-*` and `data-*`. The snapshot keeps the upstream `FieldLabel.defaultChecked` usage in `field-checkbox` for visibility. The check excludes that input-only attribute on the label. Use `defaultChecked` on `Checkbox` in Fict.

For custom hosts, supply `render={<Button />}` on a trigger or `render={<a href="…" />}` on a link. The host keeps its own children if present. Otherwise it receives the wrapper's children, including reactive labels. Existing `asChild` compositions remain supported. Components that use `RenderTarget` also accept a callback. Forward its attributes to one host, for example `const link = (attrs: Record<string, unknown>) => <a {...attrs} href="#details" />` and `<Badge render={link}>Details</Badge>`. For primitives that expose a second state argument, see `renderElement`.

The consumer suite exercises specific prop values through examples and browser tests. It cannot establish identical event order, visual output or TypeScript signatures across renderers. Run the [consumer and packaging checks](../README.md#development) and [website tests](../apps/v4/README.md#verify-the-application) for runtime, keyboard, RTL, SSR, styling and navigation coverage. The Pages test builds and verifies a local static export.

### Updating the reference

Use a clean, trusted reference checkout. Install the [website dependencies](../apps/v4/README.md#run-the-site) before regenerating icon data. The following commands rewrite the snapshots and design data in this repository. Review those changes separately from implementation changes.

```bash
UI=/path/to/shadcn-ui/ui
git -C "$UI" rev-parse HEAD
for part in registry presets typeset icons styles themes charts
do
  node "scripts/snapshot-react-$part.mjs" "$UI" || exit 1
done
git diff --stat
```

Rerun the builds and checks after the update. Review changes in upstream bases, package entry points and example directories before accepting a new snapshot.
