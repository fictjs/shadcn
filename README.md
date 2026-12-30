# @fictjs/shadcn

[![CI](https://github.com/fictjs/shadcn/actions/workflows/ci.yml/badge.svg)](https://github.com/fictjs/shadcn/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@fictjs/shadcn.svg)](https://www.npmjs.com/package/@fictjs/shadcn)
[![Website](https://img.shields.io/badge/Website-live-111827?logo=githubpages&logoColor=white)](https://fictjs.github.io/shadcn/)
![license](https://img.shields.io/npm/l/@fictjs/shadcn)

[Fict](https://github.com/fictjs/fict) components and tools inspired by [shadcn/ui](https://ui.shadcn.com). Use `fictcn` to copy source files into an application, customize them and review upstream changes before updating.

## What's in this checkout

- Browse [1,136 registry entries](#built-in-registry), including 792 examples and 166 blocks.
- Create a Vite, Node Kit or static Kit app in TypeScript or JavaScript. Share the UI package across a monorepo.
- Choose a style, font, palette, icon family and writing direction. Try a preset in Create and apply it from the CLI.
- Install from the built-in catalog, a local file, a registry namespace, a URL or a GitHub repository. Registry dependencies resolve recursively.
- Use `fictcn.lock.json` to review local changes. The CLI records per-file SHA-256 hashes and protects edited files during updates.
- See [React shadcn/ui coverage](docs/react-parity.md) for the source revision, package mapping and compatibility limits.
- Use [the website](apps/v4/README.md) for guides and interactive previews, or [Storybook](#storybook) for component development.

### Try the source CLI

The new commands, templates and registry entries described here target the next release. The published 0.6.0 package supports the [existing application quick start](#quick-start). To try this checkout, run these commands in Bash or Zsh at the repository root.

```bash
pnpm install --frozen-lockfile
pnpm build:packages
pnpm build
FICTCN_CLI="$PWD/dist/bin/fictcn.js"
fictcn() {
  node "$FICTCN_CLI" "$@"
}
```

Change to your projects directory in the same terminal, then create an app.

```bash
fictcn create -t vite -n studio --preset nova button-group-example
cd studio
pnpm dev
```

The first built-in block or example becomes the home page. To start with a counter, omit the item. See the [installation guide](apps/v4/content/docs/(root)/installation.mdx) for other options.

## Install

```bash
pnpm add -D @fictjs/shadcn
# or
npm install -D @fictjs/shadcn
# or
yarn add -D @fictjs/shadcn
# or
bun add -D @fictjs/shadcn
```

> Use Node.js 22.18.0 or later to install and run the Fict 0.40 native compiler. The CLI alone runs on Node.js 22.13.0 or later. The generated components use Radix UI 0.5. The CLI sets up Tailwind CSS 4.

Run a locally installed CLI with `pnpm exec fictcn`, `npm exec -- fictcn`, `yarn fictcn` or `bunx fictcn`.

## Quick Start

In an existing Fict application, initialize the project and install the components for a counter. Import `src/styles/globals.css` from your application entry point when using the default layout.

```bash
pnpm exec fictcn init
pnpm exec fictcn add button card
```

```tsx
import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

export default function App() {
  let count = $state(0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Counter</CardTitle>
      </CardHeader>
      <CardContent>
        <Button onClick={() => count++}>Clicked {count} times</Button>
      </CardContent>
    </Card>
  )
}
```

### Vite development with Hooks

Map `@` to the same source directory as the alias in `tsconfig.json`. If your app imports `@fictjs/hooks`, keep that package out of Vite's dependency pre-bundling. With Vite 7.3.8 and `@fictjs/vite-plugin` 0.40.0, a warm development server can lose the metadata for a derived value such as `const twice = counter.count() * 2`. The count updates but the derived text stays at its initial value.

Merge these settings into `vite.config.mjs` and restart the development server. Omit the `optimizeDeps` entry if you do not import Hooks.

```js
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import fict from '@fictjs/vite-plugin'

export default defineConfig({
  plugins: [fict()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  optimizeDeps: { exclude: ['@fictjs/hooks'] },
})
```

## Upgrading from 0.5.0

Update the existing entries in your app's `package.json` together to keep peer dependencies aligned. Keep each package in its current dependency section.

| Package | Version |
| --- | --- |
| `@fictjs/shadcn` | `^0.6.0` |
| `fict`, `@fictjs/runtime` | `^0.40.0` |
| `@fictjs/compiler`, `@fictjs/ssr`, `@fictjs/vite-plugin`, `@fictjs/webpack-plugin` if installed | `^0.40.0` |
| `@fictjs/radix-ui` | `^0.5.0` |
| `@fictjs/hooks` if installed | `^0.32.0` |

```bash
pnpm install
pnpm exec fictcn init
pnpm exec fictcn diff
pnpm exec fictcn update --dry-run
pnpm exec fictcn update
pnpm exec fictcn doctor
```

Upgrading the CLI alone leaves generated source files untouched. Refresh `progress` and `separator` to get the signal fixes. The CLI checks `fictcn.lock.json` and skips locally edited entries. Review those diffs and merge the changes you want. Reinstalling an unchanged entry preserves its original installation timestamp.

### Earlier Tailwind projects

In a Tailwind 4 project, `init` upgrades an untouched 0.4.2 stylesheet and preserves theme imports. For a customized stylesheet, replace the three old `@tailwind` directives with the following lines and adjust the config path relative to the CSS file. Put the default tokens inside `@layer base` so theme selectors can override them.

```css
@import "tailwindcss";
@config "../../tailwind.config.ts";
```

## CLI Reference

Use `fictcn --cwd <directory> <command>` to work in another project. Run `fictcn <command> --help` for the options available in your build.

### `fictcn init` and `fictcn create`

Use `init` in an existing application. It creates `fictcn.json`, the global stylesheet, Tailwind and PostCSS configuration and shared utilities. It preserves local edits by default. Use `--dry-run` to preview changes, `--skip-install` to handle dependencies yourself or `--reinstall` to recover tracked files.

```bash
fictcn init
fictcn init --preset vega --rtl button card
fictcn init --reinstall --dry-run
```

For a new project use `--template` and `--name`. `create` is an alias for `init`. Choose `--javascript` for JSX or `--monorepo` to put the app in `apps/web` and the reusable source in `packages/ui`.

```bash
fictcn create -t vite -n client --javascript button-demo
fictcn create -t kit -n dashboard --monorepo dashboard-01
fictcn create -t start -n handbook calendar-01
```

Use `pnpm dev` in the generated app. Both Kit templates run the Kit Vite plugin with Hooks excluded from pre-bundling. `pnpm dev:kit` runs the Kit CLI directly and bypasses `vite.config.ts`. Production builds and previews use the selected Kit adapter.

### Explore and configure a project

```bash
fictcn info --json
fictcn docs calendar date-picker --base fict
fictcn view button-group-example --dependencies
fictcn preset list
fictcn preset decode nova
fictcn preset resolve --json
fictcn apply nova --dry-run
fictcn migrate --list
fictcn eject --dry-run
```

`preset info` also resolves the current project. `apply` can change individual design settings. `migrate` updates supported imports or design options. `eject` inlines the CLI's Tailwind stylesheet. Pass `--keep-dependency` if other imports still use the package.

### Registry tools

Use `fictcn registry validate` and `fictcn registry build` to check and distribute a local registry. `fictcn build` is a shortcut for the builder. `fictcn registry add` configures project namespaces. Run `fictcn mcp init` to configure an editor or `fictcn mcp` to start the read-only stdio server. See the [CLI guide](apps/v4/content/docs/(root)/cli.mdx).

### `fictcn add`

Add components, examples, blocks and themes from the configured registry. Dependencies are installed automatically. For example, `dialog` includes `button`.

```bash
fictcn add <components...> [--overwrite] [--skip-install] [--dry-run]

# Examples
fictcn add button
fictcn add button-group-example --diff
fictcn add dialog tabs accordion tooltip
fictcn add select --overwrite  # replace existing files
```

### `fictcn blocks`

Install blocks that combine multiple components.

```bash
fictcn blocks add <blocks...> [--overwrite] [--skip-install] [--dry-run]
fictcn blocks list

# Examples
fictcn blocks add auth/login-form dashboard/layout
```

### `fictcn theme`

Apply color themes that override CSS custom properties with light/dark variants.

```bash
fictcn theme apply <themes...> [--overwrite] [--dry-run]
fictcn theme list

# Examples
fictcn theme apply theme-slate
```

### `fictcn diff`

Show a unified diff of local modifications against the configured registry source. Both `diff` and `update` include the component dependencies of a selected block, including newly required files.

```bash
fictcn diff [entries...]

# Examples
fictcn diff              # diff all installed entries
fictcn diff button card  # diff specific components
fictcn diff auth/login-form  # preview the block and its dependencies
```

### `fictcn update`

Update installed registry entries from the configured registry source. Without `--force`, entries with local modifications are skipped.

```bash
fictcn update [entries...] [--force] [--skip-install] [--dry-run]

# Examples
fictcn update              # update all
fictcn update button card  # update specific entries
fictcn update --force      # overwrite local changes
```

### `fictcn remove` / `fictcn uninstall`

Remove installed entries and tracked files from your project and lock file. Edited files are protected by default. Pass `--force` to remove them.

```bash
fictcn remove <entries...> [--force] [--dry-run]

# Examples
fictcn remove button
fictcn remove auth/login-form theme-slate
fictcn remove button --force
```

### `fictcn doctor`

Checks the project configuration, TypeScript aliases, CSS tokens, Tailwind settings and required npm dependencies. With the built-in registry, it also checks for missing Fict, incompatible dependency ranges and the Node.js requirement for the Fict 0.40 compiler. If you installed on an older Node.js version, upgrade Node.js and reinstall with optional dependencies enabled so the native compiler is available.

```bash
fictcn doctor
```

### `fictcn list`

List all available registry entries.

```bash
fictcn list [--type components|blocks|themes|fonts|examples|all] [--json] [--registry builtin|<url>]
```

When `--registry` is omitted, the CLI uses `fictcn.json` (`registry` field) if available.

### `fictcn search`

Search registry entries by keyword.

```bash
fictcn search <query> [--registry builtin|<url>]

# Examples
fictcn search dialog
fictcn search form
fictcn search @fict -q calendar --type ui,example --limit 5 --json
```

## Configuration

A default TypeScript project uses this `fictcn.json` at its root.

```json
{
  "$schema": "https://fictjs.github.io/shadcn/schema.json",
  "version": 1,
  "style": "tailwind-css-vars",
  "componentsDir": "src/components/ui",
  "libDir": "src/lib",
  "css": "src/styles/globals.css",
  "tailwindConfig": "tailwind.config.ts",
  "registry": "builtin",
  "aliases": {
    "base": "@"
  }
}
```

| Field            | Description                                              | Default                  |
| ---------------- | -------------------------------------------------------- | ------------------------ |
| `componentsDir`  | Project-relative directory where UI component files are written | `src/components/ui`      |
| `libDir`         | Project-relative directory for utility files (`cn.ts`, `variants.ts`) | `src/lib`                |
| `css`            | Project-relative path to the global CSS file with design tokens | `src/styles/globals.css` |
| `tailwindConfig` | Project-relative path to the Tailwind CSS configuration file | `tailwind.config.ts`     |
| `registry`       | Registry source (`builtin`, `http(s)://...`, or `file://...`) | `builtin`                |
| `aliases.base` | Source import prefix | `@` |
| `tsx` | Set to `false` to install JavaScript and JSX | `true` |
| `cssVariables` | Set to `false` to inline supported color utilities | `true` |
| `design` | Preset and project design options | Optional |
| `registries` | Registry namespaces with URL templates and optional headers or parameters | Optional |
| `registryItems` | Recorded sources for individual installs | Optional |

The CLI reads Fict catalogs and shadcn registry manifests. It supports file content inline, by reference or via item manifests. See the [registry package](packages/registry/README.md) for the schema and builder. Registry contents must be compatible with the Fict runtime.

Remote registries have these restrictions.
- `http(s)` registries can only reference `http(s)` template file URLs.
- `http(s)` registries only allow same-origin template file URLs by default.
- `file://` registries can only reference `file://` template files within the same registry root directory.
- Generated template output paths must stay project-relative and cannot traverse parent directories.

The CLI can install shared sources such as `registry:hook` and `registry:lib` alongside UI components.

The CLI applies these defaults to registry requests.
- retry on transient failures (default `2` retries)
- request timeout (default `10000ms`)
- short-lived in-process cache (default `10000ms`)
- concurrent file fetches for file-reference registries (default `16`)

Customize these defaults with the following environment variables.
- `FICTCN_REGISTRY_RETRIES`
- `FICTCN_REGISTRY_TIMEOUT_MS`
- `FICTCN_REGISTRY_RETRY_DELAY_MS`
- `FICTCN_REGISTRY_CACHE_TTL_MS`
- `FICTCN_REGISTRY_FETCH_CONCURRENCY`
- `FICTCN_ALLOW_CROSS_ORIGIN_REGISTRY_FILES` (`1` to allow cross-origin `http(s)` template file URLs)

## Lock File

`fictcn.lock.json` is generated automatically and records these details for each installed entry.

- **Version** — the registry version at install time
- **Timestamp** — when the entry was installed
- **File hashes** — SHA-256 hashes of every generated file, enabling drift detection via `fictcn diff`

Commit this file to version control so your team stays in sync.

## Built-in Registry

The [generated index](apps/v4/public/r/index.json) contains 1,136 installable entries. Counts include the following categories once each.

| Category | Count | Contents |
| --- | ---: | --- |
| Component sources | 93 | 76 UI components, 11 hooks and 6 shared libraries |
| Blocks | 166 | 96 application and layout blocks plus 70 chart blocks |
| Themes | 33 | 32 selectable palettes and the initialization stylesheet |
| Fonts | 52 | Body and heading configurations for 26 fonts |
| Examples | 792 | Individual examples and grouped galleries |

Use `fictcn list --json` to inspect the current catalog. For a complete example, run `fictcn add button-group-example`. This includes the provider around the tooltip in both SSR and client rendering. Install standalone `date-picker` and `time-picker` controls with `fictcn add date-picker time-picker`.

## Project Structure After Init

```
your-project/
├── fictcn.json               # CLI configuration
├── fictcn.lock.json          # Deterministic lock file
├── tailwind.config.ts        # Auto-configured with design tokens
├── postcss.config.mjs        # PostCSS with Tailwind + Autoprefixer
└── src/
    ├── components/
    │   └── ui/
    │       ├── button.tsx     # ← added by `fictcn add button`
    │       ├── card.tsx
    │       └── ...
    ├── lib/
    │   ├── cn.ts              # shared Tailwind class utility
    │   └── variants.ts        # class-variance-authority re-export
    └── styles/
        └── globals.css        # Tailwind directives + design tokens
```

## How It Works

1. **`fictcn init`** detects your project root, package manager, and TypeScript config. It generates baseline files and installs core dependencies (`@fictjs/radix-ui`, `class-variance-authority`, `cn`).

2. **`fictcn add button`** looks up `button` in your configured registry, resolves any registry dependencies (e.g., adding `dialog` also pulls in `button`), renders template files with your configured paths and aliases, writes them to `componentsDir`, and records everything in the lock file with SHA-256 hashes.

3. **You own the code.** Modify the generated components however you like. When the registry updates, use `fictcn diff` to see what changed, and `fictcn update` to pull in upstream improvements — your local changes are preserved unless you pass `--force`.

4. **`fictcn doctor`** checks the config file, TypeScript aliases, CSS tokens, Tailwind config and npm dependencies.

## Programmatic API

Use these TypeScript functions to maintain a project from a script.

```ts
import { runInit, runAdd, runRemove, runDiff, runDoctor, runList } from '@fictjs/shadcn'

// Initialize programmatically
await runInit({ skipInstall: true })

// Add components
await runAdd({ components: ['button', 'dialog'], overwrite: false })

// Remove entries
await runRemove({ entries: ['dialog'] })

// Check for drift
const { patches } = await runDiff()

// Validate project health
const { ok, issues } = await runDoctor()

// List registry entries
const output = runList({ type: 'components', json: true })
```

## Storybook

Use Storybook for component development. The [documentation application](apps/v4/README.md) builds and tests separately.

```bash
pnpm storybook          # start dev server on port 6006
pnpm storybook:build    # build static site
pnpm storybook:smoke    # CI smoke test
```

## Development

Install from the workspace root so the CLI can resolve the local packages.

```bash
pnpm install --frozen-lockfile
pnpm build:packages
pnpm build
pnpm lint
pnpm typecheck
pnpm test
pnpm verify:parity
pnpm verify:website
pnpm exec playwright install chromium
pnpm verify:registry
pnpm verify:javascript
pnpm verify:starters
pnpm verify:styles
pnpm verify:packed
pnpm test:e2e
```

Use `pnpm dev` for CLI watch mode and `pnpm test:watch` for unit tests. The registry checks create real TypeScript and JavaScript consumers. The starter checks reuse the Vite cache across restarts. The packed checks install npm tarballs outside the workspace. These checks may download dependencies.

## JSON Schemas

Use the published schemas for editor completion and validation.

- **Config** `https://fictjs.github.io/shadcn/schema.json`
- **Lock file** `https://fictjs.github.io/shadcn/schema/fictcn-lock.json`

Local copies are in the `schemas/` directory.

## License

[MIT](LICENSE) &copy; Fict
